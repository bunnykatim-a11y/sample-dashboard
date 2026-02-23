import { useState, useEffect } from 'react';
import { getFeedback } from '../services/api';
import SentimentChart from '../components/SentimentChart';
import CategoryChart from '../components/CategoryChart';
import EmergingThemesCard from '../components/EmergingThemesCard';
import FeedbackCard from '../components/FeedbackCard';
import { Link } from 'react-router-dom';

/**
 * Dashboard Page
 * Main overview with charts, stats, and recent feedback
 */
export default function Dashboard() {
    const [feedbackData, setFeedbackData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchData = async () => {
        try {
            setLoading(true);
            const response = await getFeedback({ limit: 6 });
            setFeedbackData(response.data);
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
            setError('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const stats = feedbackData?.stats;
    const totalFeedback = feedbackData?.pagination?.total || 0;

    // Calculate quick stats
    const positivePercent = stats?.sentimentDistribution?.Positive
        ? ((stats.sentimentDistribution.Positive / totalFeedback) * 100).toFixed(0)
        : 0;
    const bugCount = stats?.categoryDistribution?.['Bug Report'] || 0;
    const featureCount = stats?.categoryDistribution?.['Feature Request'] || 0;

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <span className="spinner w-8 h-8 mx-auto mb-4"></span>
                    <p className="text-gray-500">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <p className="text-red-400 mb-4">{error}</p>
                    <button onClick={fetchData} className="btn-primary">
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">
                    Feedback Dashboard
                </h1>
                <p className="text-gray-500">
                    AI-powered insights from your customer feedback
                </p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="card">
                    <p className="text-gray-500 text-sm mb-1">Total Feedback</p>
                    <p className="text-3xl font-bold text-white">{totalFeedback}</p>
                </div>
                <div className="card">
                    <p className="text-gray-500 text-sm mb-1">Positive Rate</p>
                    <p className="text-3xl font-bold text-green-400">{positivePercent}%</p>
                </div>
                <div className="card">
                    <p className="text-gray-500 text-sm mb-1">Bug Reports</p>
                    <p className="text-3xl font-bold text-red-400">{bugCount}</p>
                </div>
                <div className="card">
                    <p className="text-gray-500 text-sm mb-1">Feature Requests</p>
                    <p className="text-3xl font-bold text-purple-400">{featureCount}</p>
                </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <SentimentChart data={stats?.sentimentDistribution} />
                <CategoryChart data={stats?.categoryDistribution} />
                <EmergingThemesCard />
            </div>

            {/* Recent Feedback */}
            <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold text-white">Recent Feedback</h2>
                    <Link to="/feedback" className="btn-ghost text-sm">
                        View All →
                    </Link>
                </div>

                {feedbackData?.feedback?.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {feedbackData.feedback.map((item) => (
                            <FeedbackCard key={item._id} feedback={item} />
                        ))}
                    </div>
                ) : (
                    <div className="card text-center py-12">
                        <div className="text-4xl mb-4">📝</div>
                        <h3 className="text-lg font-medium text-white mb-2">No Feedback Yet</h3>
                        <p className="text-gray-500 mb-4">
                            Start by ingesting some customer feedback
                        </p>
                        <Link to="/feedback" className="btn-primary">
                            Add Feedback
                        </Link>
                    </div>
                )}
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Link to="/feedback" className="card-hover group flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-primary-500/20 flex items-center justify-center text-primary-400 group-hover:bg-primary-500/30 transition-colors">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="font-medium text-white">Ingest Feedback</h3>
                        <p className="text-sm text-gray-500">Add new customer reviews for analysis</p>
                    </div>
                </Link>

                <Link to="/search" className="card-hover group flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400 group-hover:bg-purple-500/30 transition-colors">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="font-medium text-white">Search Insights</h3>
                        <p className="text-sm text-gray-500">Ask questions about your feedback</p>
                    </div>
                </Link>
            </div>
        </div>
    );
}
