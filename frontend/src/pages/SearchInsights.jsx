import { useState } from 'react';
import { searchFeedback, analyzeCompetitor } from '../services/api';
import SearchBar from '../components/SearchBar';
import InsightModal from '../components/InsightModal';

/**
 * SearchInsights Page
 * RAG-powered semantic search and competitor analysis
 */
export default function SearchInsights() {
    const [searchLoading, setSearchLoading] = useState(false);
    const [competitorLoading, setCompetitorLoading] = useState(false);
    const [competitorText, setCompetitorText] = useState('');
    const [error, setError] = useState(null);

    // Modal state
    const [modalOpen, setModalOpen] = useState(false);
    const [modalData, setModalData] = useState(null);
    const [modalType, setModalType] = useState('search');

    const handleSearch = async (query) => {
        try {
            setSearchLoading(true);
            setError(null);

            const response = await searchFeedback(query);
            setModalData(response.data);
            setModalType('search');
            setModalOpen(true);
        } catch (err) {
            console.error('Search error:', err);
            setError(err.response?.data?.message || 'Search failed. Please try again.');
        } finally {
            setSearchLoading(false);
        }
    };

    const handleCompetitorAnalysis = async () => {
        if (!competitorText.trim()) return;

        try {
            setCompetitorLoading(true);
            setError(null);

            const response = await analyzeCompetitor(competitorText);
            setModalData(response.data);
            setModalType('competitor');
            setModalOpen(true);
        } catch (err) {
            console.error('Competitor analysis error:', err);
            setError(err.response?.data?.message || 'Analysis failed. Make sure you have feedback ingested first.');
        } finally {
            setCompetitorLoading(false);
        }
    };

    // Sample competitor reviews
    const sampleCompetitorReviews = `Their customer support is amazing - always get a response within an hour!

The interface is really outdated and feels clunky compared to modern apps.

Love the pricing - very affordable for small businesses like ours.

The mobile app crashes constantly. Had to uninstall after a week.

Great integrations with other tools we use. Slack and Jira work perfectly.

Documentation is lacking. Took forever to figure out basic features.

The analytics dashboard gives us all the insights we need. Very comprehensive.

Onboarding was confusing. No clear guide on how to get started.`;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">
                    Search Insights
                </h1>
                <p className="text-gray-500">
                    Ask questions about your feedback using AI-powered semantic search
                </p>
            </div>

            {/* Semantic Search Section */}
            <div className="card mb-8">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary-500"></span>
                    Semantic Search
                </h2>

                <p className="text-gray-400 text-sm mb-6">
                    Ask natural language questions about your customer feedback. Our AI will search through all feedback
                    and provide grounded, context-aware answers.
                </p>

                <SearchBar onSearch={handleSearch} isLoading={searchLoading} />

                {/* How it works */}
                <div className="mt-8 p-4 bg-gray-800/30 rounded-lg border border-gray-800">
                    <h3 className="text-sm font-medium text-gray-400 mb-3">How RAG Search Works</h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
                        <div className="p-3">
                            <div className="text-2xl mb-2">🔍</div>
                            <div className="text-xs text-gray-500">Your question is converted to a vector embedding</div>
                        </div>
                        <div className="p-3">
                            <div className="text-2xl mb-2">📊</div>
                            <div className="text-xs text-gray-500">We find the most similar feedback entries</div>
                        </div>
                        <div className="p-3">
                            <div className="text-2xl mb-2">🤖</div>
                            <div className="text-xs text-gray-500">AI analyzes only the relevant context</div>
                        </div>
                        <div className="p-3">
                            <div className="text-2xl mb-2">✨</div>
                            <div className="text-xs text-gray-500">You get grounded, accurate insights</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Competitor Analysis Section */}
            <div className="card">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                    Competitive Analysis
                </h2>

                <p className="text-gray-400 text-sm mb-6">
                    Paste competitor reviews to analyze their strengths and weaknesses compared to your product.
                    This helps identify opportunities for differentiation.
                </p>

                <div className="space-y-4">
                    <textarea
                        value={competitorText}
                        onChange={(e) => setCompetitorText(e.target.value)}
                        placeholder="Paste competitor reviews here. Separate each review with a blank line..."
                        className="textarea h-40 custom-scrollbar"
                        disabled={competitorLoading}
                    />

                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleCompetitorAnalysis}
                            disabled={!competitorText.trim() || competitorLoading}
                            className="btn-primary flex items-center gap-2"
                        >
                            {competitorLoading ? (
                                <>
                                    <span className="spinner"></span>
                                    Analyzing...
                                </>
                            ) : (
                                <>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                    Compare with Competitors
                                </>
                            )}
                        </button>

                        <button
                            onClick={() => setCompetitorText(sampleCompetitorReviews)}
                            className="btn-secondary text-sm"
                            disabled={competitorLoading}
                        >
                            Load Sample Data
                        </button>
                    </div>

                    <p className="text-xs text-gray-600">
                        Note: You need to have ingested your own feedback first for comparison.
                    </p>
                </div>

                {/* Competitor Analysis Features */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                        <div className="text-2xl mb-2">💪</div>
                        <h4 className="font-medium text-green-400 mb-1">Competitor Strengths</h4>
                        <p className="text-xs text-gray-500">Areas where competitors excel</p>
                    </div>
                    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                        <div className="text-2xl mb-2">⚠️</div>
                        <h4 className="font-medium text-red-400 mb-1">Competitor Weaknesses</h4>
                        <p className="text-xs text-gray-500">Pain points in competitor products</p>
                    </div>
                    <div className="p-4 bg-primary-500/10 border border-primary-500/20 rounded-lg">
                        <div className="text-2xl mb-2">🎯</div>
                        <h4 className="font-medium text-primary-400 mb-1">Opportunities</h4>
                        <p className="text-xs text-gray-500">Areas where you can differentiate</p>
                    </div>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="mt-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {error}
                    <button onClick={() => setError(null)} className="ml-auto text-red-300 hover:text-red-200">
                        ✕
                    </button>
                </div>
            )}

            {/* Insight Modal */}
            <InsightModal
                isOpen={modalOpen}
                onClose={() => {
                    setModalOpen(false);
                    setModalData(null);
                }}
                data={modalData}
                type={modalType}
            />
        </div>
    );
}
