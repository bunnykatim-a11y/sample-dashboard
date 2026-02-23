import { useState } from 'react';

/**
 * SearchBar Component
 * Natural language search input with example queries
 */
export default function SearchBar({ onSearch, isLoading }) {
    const [query, setQuery] = useState('');

    const exampleQueries = [
        "What are the main complaints about the UI?",
        "Why are users canceling subscriptions?",
        "What features do users love most?",
        "Are there any performance issues reported?"
    ];

    const handleSubmit = (e) => {
        e.preventDefault();
        if (query.trim() && !isLoading) {
            onSearch(query);
        }
    };

    const handleExampleClick = (example) => {
        setQuery(example);
        onSearch(example);
    };

    return (
        <div className="w-full">
            {/* Search Form */}
            <form onSubmit={handleSubmit} className="relative">
                <div className="relative">
                    {/* Search Icon */}
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                        {isLoading ? (
                            <span className="spinner"></span>
                        ) : (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        )}
                    </div>

                    {/* Input */}
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Ask a question about your feedback..."
                        className="w-full pl-12 pr-24 py-4 bg-gray-800/50 border border-gray-700 rounded-xl text-gray-100 placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all duration-200 text-lg"
                        disabled={isLoading}
                    />

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={!query.trim() || isLoading}
                        className="absolute right-2 top-1/2 -translate-y-1/2 btn-primary py-2 px-4 text-sm"
                    >
                        {isLoading ? 'Searching...' : 'Search'}
                    </button>
                </div>
            </form>

            {/* Example Queries */}
            <div className="mt-4">
                <p className="text-xs text-gray-600 mb-2">Try asking:</p>
                <div className="flex flex-wrap gap-2">
                    {exampleQueries.map((example, index) => (
                        <button
                            key={index}
                            onClick={() => handleExampleClick(example)}
                            disabled={isLoading}
                            className="text-xs px-3 py-1.5 bg-gray-800/50 border border-gray-700 rounded-full text-gray-400 hover:text-primary-400 hover:border-primary-500/50 transition-all duration-200 disabled:opacity-50"
                        >
                            {example}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
