import express from 'express';
import multer from 'multer';
import {
    ingestFeedback,
    getAllFeedback,
    semanticSearch,
    createActionItem,
    analyzeCompetitor,
    getEmergingThemes,
    deleteFeedback
} from '../controllers/feedbackController.js';

const router = express.Router();

/**
 * FEEDBACK ROUTES
 * All routes are prefixed with /api
 */

// Configure Multer for memory storage
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// POST /api/feedback/ingest - Bulk ingest customer feedback (supports files)
router.post('/feedback/ingest', upload.array('files', 5), ingestFeedback);

// GET /api/feedback - Get all feedback with pagination
router.get('/feedback', getAllFeedback);

// DELETE /api/feedback/:id - Delete specific feedback
router.delete('/feedback/:id', deleteFeedback);

// POST /api/search - Semantic search with RAG
router.post('/search', semanticSearch);

// POST /api/action-item - Generate action item from feedback
router.post('/action-item', createActionItem);

// POST /api/competitor-analysis - Compare against competitor
router.post('/competitor-analysis', analyzeCompetitor);

// GET /api/themes - Get emerging themes
router.get('/themes', getEmergingThemes);

export default router;
