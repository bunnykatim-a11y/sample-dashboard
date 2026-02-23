import Feedback from '../models/Feedback.js';
import * as geminiService from '../services/geminiService.js';
import * as pineconeService from '../services/pineconeService.js';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdf = require('pdf-parse');


/**
 * FEEDBACK CONTROLLER
 * Handles all feedback-related API endpoints
 * 
 * Key flows:
 * 1. Ingest: Parse → Analyze → Store in MongoDB → Embed → Store in Pinecone
 * 2. Search: Embed query → Query Pinecone → Fetch from MongoDB → RAG response
 * 3. Action Item: Fetch feedback → Generate structured action item
 */

/**
 * POST /api/feedback/ingest
 * Bulk ingest customer feedback (20-50 reviews)
 * 
 * Request body: { feedback: "Review 1\n\nReview 2\n\nReview 3..." }
 * 
 * Flow for each review:
 * 1. Call Gemini to analyze (summary, sentiment, category)
 * 2. Store in MongoDB
 * 3. Generate embedding
 * 4. Store embedding in Pinecone with MongoDB ID
 */
export async function ingestFeedback(req, res) {
    try {
        let { feedback } = req.body;
        const files = req.files || [];

        // Initialize feedback string if not provided
        if (!feedback) feedback = '';

        // Process uploaded files
        if (files && files.length > 0) {
            console.log(`📂 Processing ${files.length} uploaded files...`);

            for (const file of files) {
                try {
                    console.log(`  - Processing ${file.originalname} (${file.mimetype})`);

                    let extractedText = '';

                    if (file.mimetype === 'application/pdf') {
                        // Process PDF
                        const data = await pdf(file.buffer);
                        extractedText = data.text;
                    } else if (file.mimetype.startsWith('image/')) {
                        // Process Image using Gemini Vision
                        extractedText = await geminiService.extractTextFromImage(file.buffer, file.mimetype);
                    } else if (file.mimetype === 'text/plain' || file.mimetype === 'text/csv') {
                        // Process Text files
                        extractedText = file.buffer.toString('utf8');
                    }

                    if (extractedText && extractedText.trim().length > 0) {
                        feedback += `\n\n--- FILE: ${file.originalname} ---\n${extractedText}`;
                    }

                } catch (err) {
                    console.error(`Error processing file ${file.originalname}:`, err);
                    // Continue processing other files even if one fails
                }
            }
        }

        if ((!feedback || typeof feedback !== 'string' || feedback.trim().length === 0) && files.length === 0) {
            return res.status(400).json({
                error: 'Feedback content is required',
                message: 'Please provide feedback text or upload files'
            });
        }

        // Split feedback into individual reviews
        // Supports double newline, numbered lists, or bullet points as separators
        const reviews = feedback
            .split(/\n\n+|\n(?=\d+\.|\-|\•)/)
            .map(r => r.replace(/^\d+\.\s*|\-\s*|\•\s*/, '').trim())
            .filter(r => r.length > 10); // Filter out empty or very short entries

        if (reviews.length === 0) {
            return res.status(400).json({
                error: 'No valid reviews found',
                message: 'Please separate reviews with blank lines'
            });
        }


        console.log(`📝 Processing ${reviews.length} reviews...`);

        const results = [];
        const errors = [];

        // Process each review
        for (let i = 0; i < reviews.length; i++) {
            const reviewText = reviews[i];

            try {
                // Step 1: Analyze with Gemini
                console.log(`  Analyzing review ${i + 1}/${reviews.length}...`);
                const analysis = await geminiService.analyzeFeedback(reviewText);

                // Step 2: Store in MongoDB
                const feedbackDoc = new Feedback({
                    raw_text: reviewText,
                    summary: analysis.summary,
                    sentiment: analysis.sentiment,
                    category: analysis.category,
                    created_at: new Date()
                });

                await feedbackDoc.save();

                // Step 3: Generate embedding
                const embedding = await geminiService.generateEmbedding(reviewText);

                // Step 4: Store in Pinecone
                await pineconeService.upsertVector(
                    feedbackDoc._id.toString(),
                    embedding,
                    {
                        sentiment: analysis.sentiment,
                        category: analysis.category
                    }
                );

                results.push({
                    id: feedbackDoc._id,
                    summary: analysis.summary,
                    sentiment: analysis.sentiment,
                    category: analysis.category
                });

            } catch (error) {
                console.error(`  Error processing review ${i + 1}:`, error.message);
                errors.push({
                    review: reviewText.substring(0, 50) + '...',
                    error: error.message
                });
            }
        }

        console.log(`✅ Processed ${results.length} reviews successfully`);

        res.status(201).json({
            message: `Successfully processed ${results.length} out of ${reviews.length} reviews`,
            processed: results.length,
            total: reviews.length,
            results,
            errors: errors.length > 0 ? errors : undefined
        });

    } catch (error) {
        console.error('Error in ingestFeedback:', error);
        res.status(500).json({
            error: 'Failed to process feedback',
            message: error.message
        });
    }
}

/**
 * GET /api/feedback
 * Retrieve all feedback with optional filtering and pagination
 * 
 * Query params:
 * - page (default: 1)
 * - limit (default: 20)
 * - sentiment (Positive|Negative|Neutral)
 * - category (Bug Report|Feature Request|Praise|Other)
 */
export async function getAllFeedback(req, res) {
    try {
        const {
            page = 1,
            limit = 20,
            sentiment,
            category
        } = req.query;

        // Build filter
        const filter = {};
        if (sentiment) filter.sentiment = sentiment;
        if (category) filter.category = category;

        // Execute query with pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [feedback, total] = await Promise.all([
            Feedback.find(filter)
                .sort({ created_at: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            Feedback.countDocuments(filter)
        ]);

        // Calculate stats
        const stats = await Feedback.aggregate([
            {
                $group: {
                    _id: null,
                    totalCount: { $sum: 1 },
                    sentimentCounts: {
                        $push: '$sentiment'
                    },
                    categoryCounts: {
                        $push: '$category'
                    }
                }
            }
        ]);

        // Count sentiments and categories
        const sentimentDistribution = {
            Positive: 0,
            Negative: 0,
            Neutral: 0
        };

        const categoryDistribution = {
            'Bug Report': 0,
            'Feature Request': 0,
            'Praise': 0,
            'Other': 0
        };

        if (stats.length > 0) {
            stats[0].sentimentCounts.forEach(s => sentimentDistribution[s]++);
            stats[0].categoryCounts.forEach(c => categoryDistribution[c]++);
        }

        res.json({
            feedback,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            },
            stats: {
                sentimentDistribution,
                categoryDistribution
            }
        });

    } catch (error) {
        console.error('Error in getAllFeedback:', error);
        res.status(500).json({
            error: 'Failed to retrieve feedback',
            message: error.message
        });
    }
}

/**
 * POST /api/search
 * Semantic search with RAG
 * 
 * Request body: { query: "What are the main complaints about the UI?" }
 * 
 * RAG Flow:
 * 1. Generate embedding for user query
 * 2. Query Pinecone for top 5 similar feedback
 * 3. Retrieve full documents from MongoDB
 * 4. Construct grounded prompt with context
 * 5. Generate answer with Gemini
 */
export async function semanticSearch(req, res) {
    try {
        const { query } = req.body;

        if (!query || typeof query !== 'string') {
            return res.status(400).json({
                error: 'Query is required',
                message: 'Please provide a search query'
            });
        }

        console.log(`🔍 Searching: "${query}"`);

        // Step 1: Generate query embedding
        const queryEmbedding = await geminiService.generateEmbedding(query);

        // Step 2: Query Pinecone for similar vectors
        const matches = await pineconeService.queryVectors(queryEmbedding, 5);

        if (matches.length === 0) {
            return res.json({
                query,
                answer: 'No relevant feedback found for this query.',
                sources: []
            });
        }

        // Step 3: Retrieve full documents from MongoDB
        const feedbackIds = matches.map(m => m.id);
        const feedbackDocs = await Feedback.find({
            _id: { $in: feedbackIds }
        });

        // Step 4 & 5: Generate RAG response
        const answer = await geminiService.generateRAGResponse(query, feedbackDocs);

        res.json({
            query,
            answer,
            sources: feedbackDocs.map(doc => ({
                id: doc._id,
                summary: doc.summary,
                sentiment: doc.sentiment,
                category: doc.category,
                score: matches.find(m => m.id === doc._id.toString())?.score
            }))
        });

    } catch (error) {
        console.error('Error in semanticSearch:', error);
        res.status(500).json({
            error: 'Search failed',
            message: error.message
        });
    }
}

/**
 * POST /api/action-item
 * Generate action item from feedback
 * 
 * Request body: { feedbackId: "..." }
 */
export async function createActionItem(req, res) {
    try {
        const { feedbackId } = req.body;

        if (!feedbackId) {
            return res.status(400).json({
                error: 'Feedback ID is required'
            });
        }

        // Retrieve feedback
        const feedback = await Feedback.findById(feedbackId);

        if (!feedback) {
            return res.status(404).json({
                error: 'Feedback not found'
            });
        }

        // Validate category
        if (!['Bug Report', 'Feature Request'].includes(feedback.category)) {
            return res.status(400).json({
                error: 'Invalid category',
                message: 'Action items can only be created for Bug Reports or Feature Requests'
            });
        }

        // Generate action item
        const actionItem = await geminiService.generateActionItem(feedback);

        res.json({
            feedbackId: feedback._id,
            originalFeedback: feedback.summary,
            category: feedback.category,
            actionItem
        });

    } catch (error) {
        console.error('Error in createActionItem:', error);
        res.status(500).json({
            error: 'Failed to create action item',
            message: error.message
        });
    }
}

/**
 * POST /api/competitor-analysis
 * Compare competitor feedback against our feedback
 * 
 * Request body: { competitorFeedback: "..." }
 */
export async function analyzeCompetitor(req, res) {
    try {
        const { competitorFeedback } = req.body;

        if (!competitorFeedback || typeof competitorFeedback !== 'string') {
            return res.status(400).json({
                error: 'Competitor feedback is required'
            });
        }

        // Get our recent feedback for comparison
        const ourFeedback = await Feedback.find()
            .sort({ created_at: -1 })
            .limit(30);

        if (ourFeedback.length === 0) {
            return res.status(400).json({
                error: 'No feedback available',
                message: 'Please ingest some feedback first before running competitor analysis'
            });
        }

        // Analyze competitor
        const analysis = await geminiService.analyzeCompetitor(ourFeedback, competitorFeedback);

        res.json({
            ourFeedbackCount: ourFeedback.length,
            analysis
        });

    } catch (error) {
        console.error('Error in analyzeCompetitor:', error);
        res.status(500).json({
            error: 'Competitor analysis failed',
            message: error.message
        });
    }
}

/**
 * GET /api/themes
 * Get emerging themes from recent feedback
 */
export async function getEmergingThemes(req, res) {
    try {
        // Get most recent 50 feedback entries
        const recentFeedback = await Feedback.find()
            .sort({ created_at: -1 })
            .limit(50);

        if (recentFeedback.length === 0) {
            return res.json({
                themes: [],
                message: 'No feedback available for theme analysis'
            });
        }

        // Detect themes
        const themes = await geminiService.detectThemes(recentFeedback);

        res.json({
            feedbackAnalyzed: recentFeedback.length,
            themes
        });

    } catch (error) {
        console.error('Error in getEmergingThemes:', error);
        res.status(500).json({
            error: 'Theme detection failed',
            message: error.message
        });
    }
}

/**
 * DELETE /api/feedback/:id
 * Delete a feedback entry
 */
export async function deleteFeedback(req, res) {
    try {
        const { id } = req.params;

        const feedback = await Feedback.findByIdAndDelete(id);

        if (!feedback) {
            return res.status(404).json({
                error: 'Feedback not found'
            });
        }

        // Also delete from Pinecone
        await pineconeService.deleteVector(id);

        res.json({
            message: 'Feedback deleted successfully',
            id
        });

    } catch (error) {
        console.error('Error in deleteFeedback:', error);
        res.status(500).json({
            error: 'Failed to delete feedback',
            message: error.message
        });
    }
}
