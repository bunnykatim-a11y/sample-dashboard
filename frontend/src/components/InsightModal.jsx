/**
 * InsightModal Component
 * Displays RAG search results and competitor analysis in a modal
 */
export default function InsightModal({ isOpen, onClose, data, type = 'search' }) {
    if (!isOpen) return null;

    const isSearch = type === 'search';
    const isCompetitor = type === 'competitor';

    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="p-6 border-b border-gray-800">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            {isSearch && (
                                <>
                                    <span className="text-2xl">🔍</span>
                                    Search Insights
                                </>
                            )}
                            {isCompetitor && (
                                <>
                                    <span className="text-2xl">⚔️</span>
                                    Competitive Analysis
                                </>
                            )}
                        </h2>
                        <button
                            onClick={onClose}
                            className="text-gray-500 hover:text-white transition-colors p-2 hover:bg-gray-800 rounded-lg"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {isSearch && data?.query && (
                        <p className="text-gray-400 text-sm mt-2">
                            <span className="text-gray-600">Query:</span> "{data.query}"
                        </p>
                    )}
                </div>

                {/* Content */}
                <div className="p-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
                    {/* Search Results */}
                    {isSearch && (
                        <>
                            {/* AI Answer */}
                            <div className="mb-6">
                                <h3 className="text-sm font-semibold text-primary-400 uppercase tracking-wide mb-3">
                                    AI Analysis
                                </h3>
                                <div className="prose prose-invert prose-sm max-w-none">
                                    <div className="text-gray-300 leading-relaxed whitespace-pre-wrap bg-gray-800/50 rounded-lg p-4 border border-gray-700">
                                        {data?.answer || 'No response available'}
                                    </div>
                                </div>
                            </div>

                            {/* Sources */}
                            {data?.sources && data.sources.length > 0 && (
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                                        Sources ({data.sources.length})
                                    </h3>
                                    <div className="space-y-2">
                                        {data.sources.map((source, index) => (
                                            <div
                                                key={source.id || index}
                                                className="p-3 bg-gray-800/30 rounded-lg border border-gray-800 hover:border-gray-700 transition-colors"
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <p className="text-sm text-gray-400">{source.summary}</p>
                                                    <span className={`badge ${source.sentiment === 'Positive' ? 'badge-positive' :
                                                            source.sentiment === 'Negative' ? 'badge-negative' :
                                                                'badge-neutral'
                                                        }`}>
                                                        {source.sentiment}
                                                    </span>
                                                </div>
                                                {source.score && (
                                                    <p className="text-xs text-gray-600 mt-2">
                                                        Relevance: {(source.score * 100).toFixed(1)}%
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {/* Competitor Analysis */}
                    {isCompetitor && data?.analysis && (
                        <div className="space-y-6">
                            {/* Competitor Strengths */}
                            <div>
                                <h3 className="text-sm font-semibold text-green-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                                    <span>💪</span> Competitor Strengths
                                </h3>
                                <ul className="space-y-2">
                                    {data.analysis.competitor_strengths?.map((item, index) => (
                                        <li key={index} className="flex items-start gap-2 text-gray-300 text-sm">
                                            <span className="text-green-500 mt-0.5">•</span>
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Competitor Weaknesses */}
                            <div>
                                <h3 className="text-sm font-semibold text-red-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                                    <span>⚠️</span> Competitor Weaknesses
                                </h3>
                                <ul className="space-y-2">
                                    {data.analysis.competitor_weaknesses?.map((item, index) => (
                                        <li key={index} className="flex items-start gap-2 text-gray-300 text-sm">
                                            <span className="text-red-500 mt-0.5">•</span>
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Opportunities */}
                            <div>
                                <h3 className="text-sm font-semibold text-primary-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                                    <span>🎯</span> Opportunities for Us
                                </h3>
                                <ul className="space-y-2">
                                    {data.analysis.opportunities_for_us?.map((item, index) => (
                                        <li key={index} className="flex items-start gap-2 text-gray-300 text-sm">
                                            <span className="text-primary-500 mt-0.5">•</span>
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-800 flex justify-end">
                    <button onClick={onClose} className="btn-secondary">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
