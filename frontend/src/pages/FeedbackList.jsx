import { useState, useEffect, useRef } from 'react';
import { getFeedback, ingestFeedback, deleteFeedback as deleteFeedbackApi, createActionItem } from '../services/api';
import FeedbackCard from '../components/FeedbackCard';
import ActionItemModal from '../components/ActionItemModal';

/**
 * FeedbackList Page
 * Manage and ingest customer feedback
 */
export default function FeedbackList() {
    const [feedback, setFeedback] = useState([]);
    const [loading, setLoading] = useState(true);
    const [ingesting, setIngesting] = useState(false);
    const [inputText, setInputText] = useState('');
    const [files, setFiles] = useState([]);
    const fileInputRef = useRef(null);
    const [pagination, setPagination] = useState(null);
    const [filter, setFilter] = useState({ sentiment: '', category: '' });
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);

    // Action item modal state
    const [actionModalOpen, setActionModalOpen] = useState(false);
    const [actionModalData, setActionModalData] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [selectedFeedback, setSelectedFeedback] = useState(null);

    const fetchFeedback = async (page = 1) => {
        try {
            setLoading(true);
            const params = { page, limit: 12 };
            if (filter.sentiment) params.sentiment = filter.sentiment;
            if (filter.category) params.category = filter.category;

            const response = await getFeedback(params);
            setFeedback(response.data.feedback);
            setPagination(response.data.pagination);
        } catch (err) {
            console.error('Error fetching feedback:', err);
            setError('Failed to load feedback');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFeedback();
    }, [filter]);

    const handleIngest = async () => {
        if (!inputText.trim() && files.length === 0) return;

        try {
            setIngesting(true);
            setError(null);
            setSuccessMessage(null);

            const formData = new FormData();
            if (inputText.trim()) {
                formData.append('feedback', inputText);
            }

            files.forEach(file => {
                formData.append('files', file);
            });

            const response = await ingestFeedback(formData);

            setSuccessMessage(`Successfully processed ${response.data.processed} reviews!`);
            setInputText('');
            setFiles([]); // Clear files
            fetchFeedback(); // Refresh the list

            // Clear success message after 5 seconds
            setTimeout(() => setSuccessMessage(null), 5000);
        } catch (err) {
            console.error('Error ingesting feedback:', err);
            setError(err.response?.data?.message || 'Failed to process feedback');
        } finally {
            setIngesting(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteFeedbackApi(id);
            setFeedback(prev => prev.filter(f => f._id !== id));
        } catch (err) {
            console.error('Error deleting feedback:', err);
            setError('Failed to delete feedback');
        }
    };

    const handleCreateActionItem = async (feedbackId) => {
        try {
            setActionLoading(true);
            const feedbackItem = feedback.find(f => f._id === feedbackId);
            setSelectedFeedback(feedbackItem);

            const response = await createActionItem(feedbackId);
            setActionModalData(response.data);
            setActionModalOpen(true);
        } catch (err) {
            console.error('Error creating action item:', err);
            setError('Failed to create action item');
        } finally {
            setActionLoading(false);
        }
    };

    // Sample feedback for testing
    const sampleFeedback = `Love the new dashboard design! It's so much cleaner and easier to navigate. Great work team!

The app crashes every time I try to export data to CSV. This is really frustrating because I need this for my weekly reports.

Would be great if you could add a dark mode option. My eyes hurt when using the app late at night.

Customer support was incredibly helpful. They resolved my issue within minutes. 5 stars!

The loading times have gotten much worse since the last update. Pages take 10+ seconds to load now.

Please add integration with Slack. It would make team collaboration so much easier.

The mobile app is buggy. Buttons don't respond half the time and the layout is broken on my iPhone.

Absolutely love the new AI features! The auto-categorization saves me hours every week.

Billing is confusing. I was charged twice and can't figure out how to get a refund.

The onboarding tutorial was fantastic. Made it super easy to get started with the platform.`;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">
                    Customer Feedback
                </h1>
                <p className="text-gray-500">
                    Ingest, analyze, and manage customer reviews
                </p>
            </div>

            {/* Feedback Ingestion */}
            <div className="card mb-8">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary-500"></span>
                    Ingest New Feedback
                </h2>

                <div className="space-y-4">
                    <div>
                        <textarea
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder="Paste 20-50 customer reviews here. Separate each review with a blank line..."
                            className="textarea h-48 custom-scrollbar resize-none"
                            disabled={ingesting}
                        />

                        {/* Selected Files List */}
                        {files.length > 0 && (
                            <div className="mt-3 space-y-2">
                                {files.map((file, index) => (
                                    <div key={index} className="flex items-center justify-between p-2 bg-gray-800 rounded text-sm group">
                                        <div className="flex items-center gap-2 text-gray-300">
                                            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                            <span className="truncate max-w-[200px]">{file.name}</span>
                                            <span className="text-gray-600 text-xs">({(file.size / 1024).toFixed(0)} KB)</span>
                                        </div>
                                        <button
                                            onClick={() => setFiles(prev => prev.filter((_, i) => i !== index))}
                                            className="text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <p className="text-xs text-gray-600 mt-2">
                            Tip: Upload PDF, Text, CSV files or Images (screenshots of reviews). Separate manual reviews with blank lines.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <input
                            type="file"
                            multiple
                            ref={fileInputRef}
                            className="hidden"
                            accept=".pdf,.txt,.csv,image/*"
                            onChange={(e) => {
                                const newFiles = Array.from(e.target.files);
                                setFiles(prev => [...prev, ...newFiles]);
                                // Reset value to allow selecting same file again if needed
                                e.target.value = null;
                            }}
                        />

                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="btn-secondary flex items-center gap-2"
                            disabled={ingesting}
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                            </svg>
                            Attach Files
                        </button>

                        <button
                            onClick={handleIngest}
                            disabled={(!inputText.trim() && files.length === 0) || ingesting}
                            className="btn-primary flex items-center gap-2"
                        >
                            {ingesting ? (
                                <>
                                    <span className="spinner"></span>
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                    </svg>
                                    Analyze & Ingest
                                </>
                            )}
                        </button>

                        <button
                            onClick={() => setInputText(sampleFeedback)}
                            className="btn-secondary text-sm"
                            disabled={ingesting}
                        >
                            Load Sample Data
                        </button>
                    </div>

                    {/* Success/Error Messages */}
                    {successMessage && (
                        <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm flex items-center gap-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {successMessage}
                        </div>
                    )}

                    {error && (
                        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm flex items-center gap-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {error}
                            <button onClick={() => setError(null)} className="ml-auto text-red-300 hover:text-red-200">
                                ✕
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-4 mb-6">
                <div className="flex items-center gap-2">
                    <label className="text-sm text-gray-500">Sentiment:</label>
                    <select
                        value={filter.sentiment}
                        onChange={(e) => setFilter(prev => ({ ...prev, sentiment: e.target.value }))}
                        className="input py-2 px-3 w-auto text-sm"
                    >
                        <option value="">All</option>
                        <option value="Positive">Positive</option>
                        <option value="Negative">Negative</option>
                        <option value="Neutral">Neutral</option>
                    </select>
                </div>

                <div className="flex items-center gap-2">
                    <label className="text-sm text-gray-500">Category:</label>
                    <select
                        value={filter.category}
                        onChange={(e) => setFilter(prev => ({ ...prev, category: e.target.value }))}
                        className="input py-2 px-3 w-auto text-sm"
                    >
                        <option value="">All</option>
                        <option value="Bug Report">Bug Report</option>
                        <option value="Feature Request">Feature Request</option>
                        <option value="Praise">Praise</option>
                        <option value="Other">Other</option>
                    </select>
                </div>

                {(filter.sentiment || filter.category) && (
                    <button
                        onClick={() => setFilter({ sentiment: '', category: '' })}
                        className="btn-ghost text-sm"
                    >
                        Clear Filters
                    </button>
                )}

                <div className="ml-auto text-sm text-gray-500">
                    {pagination?.total || 0} total feedback entries
                </div>
            </div>

            {/* Feedback Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="card animate-pulse">
                            <div className="h-4 bg-gray-800 rounded w-1/3 mb-4"></div>
                            <div className="space-y-2">
                                <div className="h-3 bg-gray-800 rounded w-full"></div>
                                <div className="h-3 bg-gray-800 rounded w-2/3"></div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : feedback.length > 0 ? (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {feedback.map((item) => (
                            <FeedbackCard
                                key={item._id}
                                feedback={item}
                                onDelete={handleDelete}
                                onCreateActionItem={handleCreateActionItem}
                            />
                        ))}
                    </div>

                    {/* Pagination */}
                    {pagination && pagination.pages > 1 && (
                        <div className="flex items-center justify-center gap-2 mt-8">
                            <button
                                onClick={() => fetchFeedback(pagination.page - 1)}
                                disabled={pagination.page === 1}
                                className="btn-ghost"
                            >
                                ← Previous
                            </button>
                            <span className="text-gray-500 text-sm">
                                Page {pagination.page} of {pagination.pages}
                            </span>
                            <button
                                onClick={() => fetchFeedback(pagination.page + 1)}
                                disabled={pagination.page === pagination.pages}
                                className="btn-ghost"
                            >
                                Next →
                            </button>
                        </div>
                    )}
                </>
            ) : (
                <div className="card text-center py-12">
                    <div className="text-4xl mb-4">📭</div>
                    <h3 className="text-lg font-medium text-white mb-2">No Feedback Found</h3>
                    <p className="text-gray-500">
                        {filter.sentiment || filter.category
                            ? 'No feedback matches your filters'
                            : 'Ingest some customer feedback to get started'}
                    </p>
                </div>
            )}

            {/* Action Item Modal */}
            <ActionItemModal
                isOpen={actionModalOpen}
                onClose={() => {
                    setActionModalOpen(false);
                    setActionModalData(null);
                    setSelectedFeedback(null);
                }}
                data={actionModalData}
                feedback={selectedFeedback}
            />

            {/* Loading overlay for action item creation */}
            {actionLoading && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
                    <div className="card text-center">
                        <span className="spinner w-8 h-8 mx-auto mb-4"></span>
                        <p className="text-gray-300">Generating action item...</p>
                    </div>
                </div>
            )}
        </div>
    );
}
