import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import FeedbackList from './pages/FeedbackList';
import SearchInsights from './pages/SearchInsights';

/**
 * Main App Component
 * Sets up routing and global layout
 */
function App() {
    return (
        <Router>
            <div className="min-h-screen bg-gray-950">
                {/* Animated background gradient */}
                <div className="fixed inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-radial from-primary-500/10 to-transparent animate-pulse-slow"></div>
                    <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-radial from-purple-500/10 to-transparent animate-pulse-slow" style={{ animationDelay: '1.5s' }}></div>
                </div>

                {/* Main content */}
                <div className="relative z-10">
                    <Navbar />
                    <main>
                        <Routes>
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/feedback" element={<FeedbackList />} />
                            <Route path="/search" element={<SearchInsights />} />
                        </Routes>
                    </main>

                    {/* Footer */}
                    <footer className="border-t border-gray-800/50 mt-16">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-md bg-gradient-to-br from-primary-500 to-purple-500 flex items-center justify-center">
                                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                        </svg>
                                    </div>
                                    <span className="text-sm font-medium gradient-text">Insightful</span>
                                </div>
                                <p className="text-gray-600 text-sm">
                                    AI-Powered Customer Feedback Analysis Platform
                                </p>
                                <p className="text-gray-600 text-xs">
                                    Powered by Google Gemini & Pinecone
                                </p>
                            </div>
                        </div>
                    </footer>
                </div>
            </div>
        </Router>
    );
}

export default App;
