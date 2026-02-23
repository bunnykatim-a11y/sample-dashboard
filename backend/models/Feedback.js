import mongoose from 'mongoose';

/**
 * Feedback Schema
 * Stores customer feedback with AI-generated analysis
 */
const feedbackSchema = new mongoose.Schema({
    // Original customer feedback text
    raw_text: {
        type: String,
        required: true,
        trim: true
    },

    // AI-generated 1-2 sentence summary
    summary: {
        type: String,
        required: true
    },

    // Sentiment classification
    sentiment: {
        type: String,
        enum: ['Positive', 'Negative', 'Neutral'],
        required: true
    },

    // Category classification
    category: {
        type: String,
        enum: ['Bug Report', 'Feature Request', 'Praise', 'Other'],
        required: true
    },

    // Timestamp
    created_at: {
        type: Date,
        default: Date.now
    }
});

// Index for efficient querying
feedbackSchema.index({ sentiment: 1 });
feedbackSchema.index({ category: 1 });
feedbackSchema.index({ created_at: -1 });

const Feedback = mongoose.model('Feedback', feedbackSchema);

export default Feedback;
