import React, { useState } from 'react';
import { Github, Search, Key, AlertCircle } from 'lucide-react';
import { parseRepoUrl } from '../services/githubService';

interface RepoInputProps {
  onAnalyze: (owner: string, repo: string, token?: string) => void;
  isLoading: boolean;
}

const RepoInput: React.FC<RepoInputProps> = ({ onAnalyze, isLoading }) => {
  const [url, setUrl] = useState('');
  const [token, setToken] = useState('');
  const [showTokenInput, setShowTokenInput] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!url.trim()) {
      setError('Please enter a valid URL');
      return;
    }

    const parsed = parseRepoUrl(url);
    if (!parsed) {
      setError('Invalid GitHub repository URL');
      return;
    }

    onAnalyze(parsed.owner, parsed.repo, token.trim() || undefined);
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      <form onSubmit={handleSubmit} className="relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
        <div className="relative bg-surface p-2 rounded-xl border border-border flex flex-col md:flex-row gap-2 shadow-2xl">
          <div className="flex-1 flex items-center px-4 bg-background/50 rounded-lg border border-border/50 md:border-none">
            <Github className="w-5 h-5 text-text-muted mr-3" />
            <input
              type="text"
              placeholder="https://github.com/owner/repo"
              className="w-full bg-transparent border-none outline-none text-text-main placeholder-text-muted py-3"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="bg-primary hover:bg-indigo-600 text-white font-medium px-8 py-3 rounded-lg transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            {isLoading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            ) : (
              <>
                <Search className="w-4 h-4 mr-2" />
                Visualize
              </>
            )}
          </button>
        </div>
      </form>

      {error && (
        <div className="flex items-center text-red-400 text-sm px-2 animate-pulse">
          <AlertCircle className="w-4 h-4 mr-2" />
          {error}
        </div>
      )}

      <div className="flex justify-end">
        <button 
            onClick={() => setShowTokenInput(!showTokenInput)}
            className="text-xs text-text-muted hover:text-text-main flex items-center transition-colors"
        >
            <Key className="w-3 h-3 mr-1" />
            {showTokenInput ? 'Hide Token' : 'Add GitHub Token (Optional)'}
        </button>
      </div>

      {showTokenInput && (
           <div className="bg-surface p-3 rounded-lg border border-border animate-in fade-in slide-in-from-top-2 shadow-lg">
                <label className="block text-xs text-text-muted mb-1">GitHub Personal Access Token (for higher rate limits)</label>
                <input 
                    type="password" 
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="ghp_..."
                    className="w-full bg-background border border-border rounded px-3 py-2 text-sm text-text-main focus:border-primary outline-none transition-colors"
                />
           </div>
      )}
      
      <div className="flex gap-2 justify-center mt-6">
        {['facebook/react', 'airbnb/javascript', 'tailwindlabs/tailwindcss'].map((example) => (
          <button
            key={example}
            onClick={() => setUrl(`https://github.com/${example}`)}
            className="text-xs bg-surface/50 hover:bg-surface text-text-muted hover:text-text-main px-3 py-1 rounded-full border border-border transition-all shadow-sm"
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  );
};

export default RepoInput;