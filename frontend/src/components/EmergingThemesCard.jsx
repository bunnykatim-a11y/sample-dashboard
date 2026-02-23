import { useState, useEffect } from 'react';
import { getThemes } from '../services/api';

/**
 * EmergingThemesCard Component
 * Displays top 3 emerging themes detected from recent feedback
 */
export default function EmergingThemesCard() {
    const [themes, setThemes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [feedbackCount, setFeedbackCount] = useState(0);

    const fetchThemes = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await getThemes();
            setThemes(response.data.themes || []);
            setFeedbackCount(response.data.feedbackAnalyzed || 0);
        } catch (err) {
            console.error('Error fetching themes:', err);
            setError('Failed to load themes');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchThemes();
    }, []);

    // Theme icons based on index
    const themeIcons = ['🔥', '📈', '💡'];
    const themeColors = ['from-orange-500 to-red-500', 'from-blue-500 to-cyan-500', 'from-purple-500 to-pink-500'];

    return (
        <div className="card h-full">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                    Emerging Themes
                </h3>
                <button
                    onClick={fetchThemes}
                    disabled={loading}
                    className="btn-ghost text-xs flex items-center gap-1"
                >
                    <svg
                        className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Refresh
                </button>
            </div>

            {loading && (
                <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse">
                            <div className="h-4 bg-gray-800 rounded w-1/3 mb-2"></div>
                            <div className="h-3 bg-gray-800 rounded w-full"></div>
                        </div>
                    ))}
                </div>
            )}

            {error && (
                <div className="text-center py-8">
                    <p className="text-red-400 text-sm">{error}</p>
                    <button
                        onClick={fetchThemes}
                        className="btn-ghost text-sm mt-2"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {!loading && !error && themes.length === 0 && (
                <div className="text-center py-8">
                    <p className="text-gray-500 text-sm">Not enough feedback for theme detection</p>
                    <p className="text-gray-600 text-xs mt-1">Add more feedback to see emerging patterns</p>
                </div>
            )}

            {!loading && !error && themes.length > 0 && (
                <>
                    <div className="space-y-3">
                        {themes.slice(0, 3).map((theme, index) => (
                            <div
                                key={index}
                                className="p-4 rounded-lg bg-gradient-to-r opacity-90 hover:opacity-100 transition-opacity cursor-default"
                                style={{
                                    background: `linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)`,
                                    borderLeft: `3px solid`,
                                    borderImage: `linear-gradient(to bottom, ${themeColors[index].split(' ')[0].replace('from-', '#').replace('-500', '')} 0%, ${themeColors[index].split(' ')[1]?.replace('to-', '#').replace('-500', '') || '#888'} 100%) 1`
                                }}
                            >
                                <div className="flex items-start gap-3">
                                    <span className="text-xl">{themeIcons[index]}</span>
                                    <div>
                                        <h4 className="font-medium text-white text-sm">
                                            {theme.title}
                                        </h4>
                                        <p className="text-gray-400 text-xs mt-1 leading-relaxed">
                                            {theme.explanation}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <p className="text-xs text-gray-600 mt-4 text-center">
                        Based on {feedbackCount} recent feedback entries
                    </p>
                </>
            )}
        </div>
    );
}
