import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
    baseURL: '/api',
    timeout: 60000, // 60 second timeout for AI operations
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor for logging
api.interceptors.request.use(
    (config) => {
        console.log(`📤 API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => {
        console.log(`📥 API Response: ${response.status} ${response.config.url}`);
        return response;
    },
    (error) => {
        console.error('❌ API Error:', error.response?.data || error.message);
        return Promise.reject(error);
    }
);

/**
 * API SERVICE
 * Frontend API client for Insightful backend
 */

// Feedback APIs
export const ingestFeedback = (data) => {
    // If data is FormData, let axios set the content-type automatically
    // If data is a string (legacy call), wrap it
    if (typeof data === 'string') {
        return api.post('/feedback/ingest', { feedback: data });
    }
    return api.post('/feedback/ingest', data);
};

export const getFeedback = (params = {}) =>
    api.get('/feedback', { params });

export const deleteFeedback = (id) =>
    api.delete(`/feedback/${id}`);

// Search API
export const searchFeedback = (query) =>
    api.post('/search', { query });

// Action Item API
export const createActionItem = (feedbackId) =>
    api.post('/action-item', { feedbackId });

// Competitor Analysis API
export const analyzeCompetitor = (competitorFeedback) =>
    api.post('/competitor-analysis', { competitorFeedback });

// Themes API
export const getThemes = () =>
    api.get('/themes');

// Health Check
export const healthCheck = () =>
    api.get('/health');

export default api;
