/**
 * ActionItemModal Component
 * Displays AI-generated action items in a Jira-style ticket format
 */
export default function ActionItemModal({ isOpen, onClose, data, feedback }) {
    if (!isOpen) return null;

    const actionItem = data?.actionItem;
    const category = feedback?.category;

    // Priority based on category
    const priority = category === 'Bug Report' ? 'High' : 'Medium';
    const priorityColor = priority === 'High' ? 'text-red-400' : 'text-yellow-400';
    const priorityBg = priority === 'High' ? 'bg-red-500/10' : 'bg-yellow-500/10';

    // Type icon
    const typeIcon = category === 'Bug Report' ? '🐛' : '✨';
    const typeBadge = category === 'Bug Report'
        ? 'bg-red-500/20 text-red-400 border-red-500/30'
        : 'bg-purple-500/20 text-purple-400 border-purple-500/30';

    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                {/* Header - Jira-style */}
                <div className="p-6 border-b border-gray-800">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                                <span className={`badge ${typeBadge} border`}>
                                    {typeIcon} {category}
                                </span>
                                <span className={`badge ${priorityBg} ${priorityColor}`}>
                                    ⚡ {priority} Priority
                                </span>
                            </div>
                            <h2 className="text-xl font-bold text-white">
                                {actionItem?.title || 'Action Item'}
                            </h2>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-gray-500 hover:text-white transition-colors p-2 hover:bg-gray-800 rounded-lg flex-shrink-0"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                    {/* Description */}
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                            </svg>
                            Description
                        </h3>
                        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
                            <p className="text-gray-300 text-sm leading-relaxed">
                                {actionItem?.description || 'No description available'}
                            </p>
                        </div>
                    </div>

                    {/* User Impact */}
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            User Impact
                        </h3>
                        <div className="bg-gradient-to-r from-primary-500/10 to-purple-500/10 rounded-lg p-4 border border-primary-500/20">
                            <p className="text-gray-300 text-sm leading-relaxed">
                                {actionItem?.user_impact || 'Impact analysis not available'}
                            </p>
                        </div>
                    </div>

                    {/* Original Feedback Reference */}
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                            </svg>
                            Original Feedback
                        </h3>
                        <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-800">
                            <p className="text-gray-500 text-sm italic">
                                "{data?.originalFeedback || feedback?.summary}"
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer - Jira-style actions */}
                <div className="p-4 border-t border-gray-800 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>Created just now</span>
                        <span>•</span>
                        <span>Assignee: Unassigned</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => {
                                // Copy to clipboard
                                const text = `${actionItem?.title}\n\nDescription:\n${actionItem?.description}\n\nUser Impact:\n${actionItem?.user_impact}`;
                                navigator.clipboard.writeText(text);
                                alert('Copied to clipboard!');
                            }}
                            className="btn-ghost text-sm flex items-center gap-1"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                            Copy
                        </button>
                        <button onClick={onClose} className="btn-primary">
                            Done
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
