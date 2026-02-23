import { useState } from 'react';

/**
 * FeedbackCard Component
 * Displays individual feedback with sentiment badge and category tag
 * Includes action item button for Bug Reports and Feature Requests
 */
export default function FeedbackCard({ feedback, onCreateActionItem, onDelete }) {
    const [isDeleting, setIsDeleting] = useState(false);

    // Sentiment badge styling
    const sentimentStyles = {
        Positive: 'badge-positive',
        Negative: 'badge-negative',
        Neutral: 'badge-neutral'
    };

    // Category tag styling
    const categoryStyles = {
        'Bug Report': 'tag-bug',
        'Feature Request': 'tag-feature',
        'Praise': 'tag-praise',
        'Other': 'tag-other'
    };

    // Category icons
    const categoryIcons = {
        'Bug Report': '🐛',
        'Feature Request': '✨',
        'Praise': '👏',
        'Other': '💬'
    };

    const handleDelete = async () => {
        if (!window.confirm('Are you sure you want to delete this feedback?')) return;
        setIsDeleting(true);
        try {
            await onDelete?.(feedback._id);
        } finally {
            setIsDeleting(false);
        }
    };

    const canCreateActionItem = ['Bug Report', 'Feature Request'].includes(feedback.category);

    return (
        <div className="card-hover group animate-fade-in">
            {/* Header with sentiment and category */}
            <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex flex-wrap gap-2">
                    <span className={sentimentStyles[feedback.sentiment]}>
                        {feedback.sentiment === 'Positive' && '😊 '}
                        {feedback.sentiment === 'Negative' && '😟 '}
                        {feedback.sentiment === 'Neutral' && '😐 '}
                        {feedback.sentiment}
                    </span>
                    <span className={categoryStyles[feedback.category]}>
                        {categoryIcons[feedback.category]} {feedback.category}
                    </span>
                </div>

                {/* Delete button */}
                <button
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-500 hover:text-red-400 p-1"
                    title="Delete feedback"
                >
                    {isDeleting ? (
                        <span className="spinner w-4 h-4"></span>
                    ) : (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    )}
                </button>
            </div>

            {/* Summary */}
            <p className="text-gray-300 text-sm leading-relaxed mb-3">
                {feedback.summary}
            </p>

            {/* Raw text preview */}
            <details className="group/details">
                <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-400 transition-colors">
                    View original feedback
                </summary>
                <p className="mt-2 text-xs text-gray-500 bg-gray-800/50 rounded-lg p-3 border border-gray-800">
                    {feedback.raw_text}
                </p>
            </details>

            {/* Footer with timestamp and action button */}
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-800">
                <span className="text-xs text-gray-500">
                    {new Date(feedback.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    })}
                </span>

                {canCreateActionItem && onCreateActionItem && (
                    <button
                        onClick={() => onCreateActionItem(feedback._id)}
                        className="text-xs text-primary-400 hover:text-primary-300 font-medium transition-colors flex items-center gap-1"
                    >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Create Action Item
                    </button>
                )}
            </div>
        </div>
    );
}
