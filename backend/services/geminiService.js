import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * GEMINI SERVICE
 * Handles all AI model interactions for the Insightful platform
 * 
 * DEMO MODE: If no API key is configured, uses mock responses
 */

// Check if we're in demo mode
const DEMO_MODE = !process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here';

// Initialize Gemini client only if we have a real API key
let genAI = null;
if (!DEMO_MODE) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

console.log(DEMO_MODE ? '🎮 Gemini Service: DEMO MODE (no API key)' : '✅ Gemini Service: Connected');

/**
 * Demo responses for testing without API keys
 */
const demoResponses = {
    sentiments: ['Positive', 'Negative', 'Neutral'],
    categories: ['Bug Report', 'Feature Request', 'Praise', 'Other'],
    summaries: [
        'User expresses satisfaction with the product features.',
        'Customer reports technical issue affecting their workflow.',
        'Request for new functionality to improve user experience.',
        'General feedback about the service quality.',
        'Positive experience with customer support team.'
    ],
    themes: [
        { title: 'Performance Concerns', explanation: 'Multiple users reporting slow loading times and lag issues across the platform.' },
        { title: 'UI/UX Improvements', explanation: 'Growing demand for dark mode and better mobile responsiveness.' },
        { title: 'Feature Expansion', explanation: 'Users requesting integrations with popular third-party tools.' }
    ]
};

/**
 * Analyze a single piece of customer feedback
 */
export async function analyzeFeedback(text) {
    if (DEMO_MODE) {
        // Demo mode: Generate realistic-looking analysis
        await new Promise(resolve => setTimeout(resolve, 300)); // Simulate API delay

        const lowerText = text.toLowerCase();
        let sentiment = 'Neutral';
        let category = 'Other';

        // Simple keyword-based classification for demo
        if (lowerText.includes('love') || lowerText.includes('great') || lowerText.includes('amazing') || lowerText.includes('excellent') || lowerText.includes('fantastic')) {
            sentiment = 'Positive';
            category = 'Praise';
        } else if (lowerText.includes('bug') || lowerText.includes('crash') || lowerText.includes('error') || lowerText.includes('broken') || lowerText.includes('fix')) {
            sentiment = 'Negative';
            category = 'Bug Report';
        } else if (lowerText.includes('please add') || lowerText.includes('would be great') || lowerText.includes('feature') || lowerText.includes('wish') || lowerText.includes('should')) {
            sentiment = 'Neutral';
            category = 'Feature Request';
        } else if (lowerText.includes('terrible') || lowerText.includes('worst') || lowerText.includes('hate') || lowerText.includes('frustrat') || lowerText.includes('disappoint')) {
            sentiment = 'Negative';
        } else if (lowerText.includes('thank') || lowerText.includes('helpful') || lowerText.includes('awesome')) {
            sentiment = 'Positive';
            category = 'Praise';
        }

        return {
            summary: text.length > 100 ? text.substring(0, 97) + '...' : text,
            sentiment,
            category
        };
    }

    // Real API call
    const model = genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        generationConfig: {
            temperature: 0.1,
            topP: 0.8,
            maxOutputTokens: 500
        }
    });

    const prompt = `You are a customer feedback analyst. Analyze the following feedback and return ONLY valid JSON with no additional text or markdown.

FEEDBACK:
"${text}"

Return this exact JSON structure:
{
  "summary": "A clear 1-2 sentence summary of the main point",
  "sentiment": "Positive" or "Negative" or "Neutral",
  "category": "Bug Report" or "Feature Request" or "Praise" or "Other"
}

Rules:
- sentiment must be exactly one of: Positive, Negative, Neutral
- category must be exactly one of: Bug Report, Feature Request, Praise, Other
- summary should capture the core issue or compliment
- Return ONLY the JSON object, no explanations`;

    try {
        const result = await model.generateContent(prompt);
        const response = result.response.text();
        const cleaned = response.replace(/```json\n?|\n?```/g, '').trim();
        const parsed = JSON.parse(cleaned);

        if (!parsed.summary || !parsed.sentiment || !parsed.category) {
            throw new Error('Missing required fields in AI response');
        }

        const validSentiments = ['Positive', 'Negative', 'Neutral'];
        const validCategories = ['Bug Report', 'Feature Request', 'Praise', 'Other'];

        if (!validSentiments.includes(parsed.sentiment)) {
            parsed.sentiment = 'Neutral';
        }
        if (!validCategories.includes(parsed.category)) {
            parsed.category = 'Other';
        }

        return parsed;
    } catch (error) {
        console.error('Error analyzing feedback:', error);
        return {
            summary: text.substring(0, 100) + '...',
            sentiment: 'Neutral',
            category: 'Other'
        };
    }
}

/**
 * Generate embedding vector for text
 */
export async function generateEmbedding(text) {
    if (DEMO_MODE) {
        // Demo mode: Generate a deterministic fake embedding based on text hash
        await new Promise(resolve => setTimeout(resolve, 100));

        // Create a simple hash-based 768-dim vector for demo
        const embedding = [];
        for (let i = 0; i < 768; i++) {
            const charCode = text.charCodeAt(i % text.length) || 0;
            embedding.push(Math.sin(charCode * (i + 1) * 0.01) * 0.5);
        }
        return embedding;
    }

    const model = genAI.getGenerativeModel({ model: 'text-embedding-004' });

    try {
        const result = await model.embedContent(text);
        return result.embedding.values;
    } catch (error) {
        console.error('Error generating embedding:', error);
        throw error;
    }
}

/**
 * Generate RAG-grounded response to user query
 */
export async function generateRAGResponse(query, context) {
    if (DEMO_MODE) {
        await new Promise(resolve => setTimeout(resolve, 500));

        // Generate a demo response based on the context
        const sentiments = context.map(c => c.sentiment);
        const categories = context.map(c => c.category);

        const negCount = sentiments.filter(s => s === 'Negative').length;
        const posCount = sentiments.filter(s => s === 'Positive').length;
        const bugCount = categories.filter(c => c === 'Bug Report').length;

        let response = `Based on the ${context.length} relevant feedback entries found:\n\n`;

        if (query.toLowerCase().includes('complaint') || query.toLowerCase().includes('issue') || query.toLowerCase().includes('problem')) {
            response += `• ${negCount} out of ${context.length} feedback items express concerns\n`;
            response += `• ${bugCount} are specifically bug reports\n`;
            response += `• Common themes include: performance issues, UI problems, and feature gaps\n`;
        } else if (query.toLowerCase().includes('positive') || query.toLowerCase().includes('love') || query.toLowerCase().includes('like')) {
            response += `• ${posCount} out of ${context.length} feedback items are positive\n`;
            response += `• Users appreciate: ease of use, customer support, and core features\n`;
        } else {
            response += `• Sentiment breakdown: ${posCount} positive, ${negCount} negative, ${context.length - posCount - negCount} neutral\n`;
            response += `• Key insights from the feedback indicate mixed user sentiment\n`;
            response += `• Recommend focusing on addressing reported issues while maintaining strengths\n`;
        }

        return response;
    }

    const model = genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        generationConfig: {
            temperature: 0.3,
            topP: 0.9,
            maxOutputTokens: 1000
        }
    });

    const contextText = context.map((item, i) =>
        `[${i + 1}] "${item.raw_text}" (Sentiment: ${item.sentiment}, Category: ${item.category})`
    ).join('\n\n');

    const prompt = `You are an AI assistant analyzing customer feedback. Answer the user's question based STRICTLY on the provided feedback context.

USER QUESTION:
"${query}"

CUSTOMER FEEDBACK CONTEXT:
${contextText}

INSTRUCTIONS:
1. Answer ONLY based on the provided feedback - do not make up information
2. If the context doesn't contain relevant information, say "Based on the available feedback, I couldn't find specific information about this."
3. Format your response as clear bullet points
4. Reference specific feedback when making claims
5. Be concise but comprehensive

YOUR ANALYSIS:`;

    try {
        const result = await model.generateContent(prompt);
        return result.response.text();
    } catch (error) {
        console.error('Error generating RAG response:', error);
        throw error;
    }
}

/**
 * Detect emerging themes from recent feedback
 */
export async function detectThemes(feedbackList) {
    if (DEMO_MODE) {
        await new Promise(resolve => setTimeout(resolve, 400));
        return demoResponses.themes;
    }

    const model = genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        generationConfig: {
            temperature: 0.5,
            topP: 0.9,
            maxOutputTokens: 800
        }
    });

    const feedbackText = feedbackList.map((f, i) =>
        `${i + 1}. "${f.summary}" [${f.sentiment}]`
    ).join('\n');

    const prompt = `Analyze these customer feedback summaries and identify the TOP 3 EMERGING THEMES.

FEEDBACK:
${feedbackText}

Return ONLY valid JSON array with exactly 3 themes:
[
  {
    "title": "Short theme title (3-5 words)",
    "explanation": "Brief explanation of this theme (1-2 sentences)"
  }
]

Focus on:
- Recurring patterns across multiple feedback items
- New or rising concerns/praises
- Actionable insights for the product team

Return ONLY the JSON array, no other text.`;

    try {
        const result = await model.generateContent(prompt);
        const response = result.response.text();
        const cleaned = response.replace(/```json\n?|\n?```/g, '').trim();
        return JSON.parse(cleaned);
    } catch (error) {
        console.error('Error detecting themes:', error);
        return demoResponses.themes;
    }
}

/**
 * Generate action item from feedback
 */
export async function generateActionItem(feedback) {
    if (DEMO_MODE) {
        await new Promise(resolve => setTimeout(resolve, 400));

        const isBug = feedback.category === 'Bug Report';
        return {
            title: isBug
                ? `Fix: ${feedback.summary.substring(0, 50)}...`
                : `Implement: ${feedback.summary.substring(0, 50)}...`,
            description: `Based on customer feedback: "${feedback.raw_text}"\n\nThis ${isBug ? 'bug' : 'feature request'} needs to be addressed to improve user satisfaction.`,
            user_impact: isBug
                ? 'Users are experiencing disruption to their workflow. Fixing this will improve reliability and user trust.'
                : 'Users have requested this functionality. Implementing it will enhance user experience and potentially increase engagement.'
        };
    }

    const model = genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        generationConfig: {
            temperature: 0.3,
            topP: 0.9,
            maxOutputTokens: 500
        }
    });

    const prompt = `Transform this customer feedback into a clear action item for the development team.

FEEDBACK:
"${feedback.raw_text}"

CATEGORY: ${feedback.category}
SENTIMENT: ${feedback.sentiment}

Return ONLY valid JSON:
{
  "title": "Clear, actionable title (like a Jira ticket title)",
  "description": "Detailed description of what needs to be done",
  "user_impact": "How this affects users and why it matters"
}

Make it professional and actionable. Return ONLY the JSON object.`;

    try {
        const result = await model.generateContent(prompt);
        const response = result.response.text();
        const cleaned = response.replace(/```json\n?|\n?```/g, '').trim();
        return JSON.parse(cleaned);
    } catch (error) {
        console.error('Error generating action item:', error);
        throw error;
    }
}

/**
 * Analyze competitor feedback
 */
export async function analyzeCompetitor(ourFeedback, competitorFeedback) {
    if (DEMO_MODE) {
        await new Promise(resolve => setTimeout(resolve, 600));

        return {
            competitor_strengths: [
                'Strong customer support with fast response times',
                'Competitive pricing for small businesses',
                'Good integration ecosystem with popular tools'
            ],
            competitor_weaknesses: [
                'Outdated user interface lacking modern design',
                'Mobile app has stability issues',
                'Limited documentation and onboarding'
            ],
            opportunities_for_us: [
                'Focus on superior UI/UX to differentiate',
                'Invest in mobile experience as competitor weakness',
                'Provide better onboarding and documentation'
            ]
        };
    }

    const model = genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        generationConfig: {
            temperature: 0.5,
            topP: 0.9,
            maxOutputTokens: 1000
        }
    });

    const ourSummaries = ourFeedback.map(f => f.summary).join('\n- ');

    const prompt = `Compare competitor feedback against our product feedback and provide strategic insights.

OUR PRODUCT FEEDBACK THEMES:
- ${ourSummaries}

COMPETITOR REVIEWS:
${competitorFeedback}

Return ONLY valid JSON:
{
  "competitor_strengths": ["strength 1", "strength 2", "strength 3"],
  "competitor_weaknesses": ["weakness 1", "weakness 2", "weakness 3"],
  "opportunities_for_us": ["opportunity 1", "opportunity 2", "opportunity 3"]
}

Focus on actionable competitive intelligence. Return ONLY the JSON object.`;

    try {
        const result = await model.generateContent(prompt);
        const response = result.response.text();
        const cleaned = response.replace(/```json\n?|\n?```/g, '').trim();
        return JSON.parse(cleaned);
    } catch (error) {
        console.error('Error analyzing competitor:', error);
        throw error;
    }
}

/**
 * Extract text from an image using Gemini Vision
 * @param {Buffer} imageBuffer - Buffer containing the image data
 * @param {string} mimeType - MIME type of the image (e.g., 'image/jpeg')
 */
export async function extractTextFromImage(imageBuffer, mimeType) {
    if (DEMO_MODE) {
        await new Promise(resolve => setTimeout(resolve, 500));
        return "This is a demo extraction from an image. In a real environment, Gemini would analyze the image content and extract any visible text, including handwritten notes or screenshots of reviews.";
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = "Please transcribe all the text found in this image. Do not add any commentary, just provide the raw text.";

    try {
        const result = await model.generateContent([
            prompt,
            {
                inlineData: {
                    data: imageBuffer.toString('base64'),
                    mimeType
                }
            }
        ]);
        return result.response.text();
    } catch (error) {
        console.error('Error in extractTextFromImage:', error);
        throw error;
    }
}
