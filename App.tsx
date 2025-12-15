import React, { useState } from 'react';
import RepoInput from './components/RepoInput';
import Dashboard from './components/Dashboard';
import { RepoData } from './types';
import { fetchRepoData } from './services/githubService';
import { Code2 } from 'lucide-react';
import { ThemeProvider } from './context/ThemeContext';
import ThemeToggle from './components/ThemeToggle';

const AppContent: React.FC = () => {
  const [repoData, setRepoData] = useState<RepoData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (owner: string, repo: string, token?: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchRepoData(owner, repo, token);
      setRepoData(data);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
      setRepoData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setRepoData(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-background text-text-main selection:bg-primary/30 transition-colors duration-300">
        {!repoData ? (
          <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
             {/* Positioned Theme Toggle */}
             <div className="absolute top-4 right-4 z-50">
                <ThemeToggle />
             </div>

            {/* Background Decorations */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl opacity-20 animate-pulse"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl opacity-20 animate-pulse" style={{animationDelay: '1s'}}></div>
            </div>

            <div className="relative z-10 text-center space-y-8 w-full max-w-4xl">
                <div className="flex justify-center mb-6">
                    <div className="p-4 bg-surface rounded-2xl border border-border shadow-2xl backdrop-blur-lg">
                        <Code2 className="w-12 h-12 text-primary" />
                    </div>
                </div>
                
                <h1 className="text-4xl md:text-6xl font-bold text-text-main tracking-tight">
                    Visualize <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">GitHub</span> Repositories
                </h1>
                <p className="text-lg text-text-muted max-w-2xl mx-auto">
                    Explore file structures, analyze codebase statistics, and gain AI-powered insights instantly. Just paste a link.
                </p>

                <div className="mt-12">
                     <RepoInput onAnalyze={handleAnalyze} isLoading={loading} />
                </div>
                
                {error && (
                    <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 inline-block animate-bounce">
                        {error}
                    </div>
                )}
            </div>
            
            <footer className="absolute bottom-6 text-sm text-text-muted font-mono">
                Powered by GitHub API & Gemini AI
            </footer>
          </div>
        ) : (
          <Dashboard data={repoData} onReset={handleReset} />
        )}
    </div>
  );
};

const App: React.FC = () => {
    return (
        <ThemeProvider>
            <AppContent />
        </ThemeProvider>
    );
}

export default App;