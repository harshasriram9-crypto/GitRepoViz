import React, { useState, useEffect } from 'react';
import { Sparkles, MessageSquare, RefreshCw } from 'lucide-react';
import { RepoData } from '../types';
import { analyzeRepo, askRepoQuestion } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface AIInsightsProps {
  repoData: RepoData;
}

const AIInsights: React.FC<AIInsightsProps> = ({ repoData }) => {
  const [summary, setSummary] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [isAsking, setIsAsking] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const generateSummary = async () => {
      setIsLoading(true);
      try {
        const result = await analyzeRepo(repoData);
        if (isMounted) setSummary(result);
      } catch (e) {
        if (isMounted) setSummary('Unable to generate analysis. Please ensure API Key is configured.');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    if (repoData && !summary) {
        generateSummary();
    }

    return () => { isMounted = false; };
  }, [repoData]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    
    setIsAsking(true);
    setAnswer('');
    try {
        const result = await askRepoQuestion(repoData, question);
        setAnswer(result);
    } catch (e) {
        setAnswer("Failed to get an answer. Try again.");
    } finally {
        setIsAsking(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* Summary Section */}
      <div className="lg:col-span-2 bg-surface p-6 rounded-xl border border-border flex flex-col shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center text-primary">
            <Sparkles className="w-5 h-5 mr-2" />
            <h3 className="font-semibold text-text-main">AI Repository Analysis</h3>
          </div>
          {isLoading && <RefreshCw className="w-4 h-4 animate-spin text-text-muted" />}
        </div>
        
        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
          {isLoading ? (
            <div className="space-y-3 animate-pulse">
                <div className="h-4 bg-highlight/10 rounded w-3/4"></div>
                <div className="h-4 bg-highlight/10 rounded w-1/2"></div>
                <div className="h-4 bg-highlight/10 rounded w-5/6"></div>
                <div className="h-20 bg-highlight/10 rounded w-full mt-4"></div>
            </div>
          ) : (
            <div className="prose prose-sm max-w-none text-text-main prose-strong:text-text-main prose-headings:text-text-main prose-code:text-primary dark:prose-invert">
              <ReactMarkdown>{summary}</ReactMarkdown>
            </div>
          )}
        </div>
      </div>

      {/* Q&A Section */}
      <div className="bg-surface p-6 rounded-xl border border-border flex flex-col shadow-sm">
         <div className="flex items-center text-primary mb-4">
            <MessageSquare className="w-5 h-5 mr-2" />
            <h3 className="font-semibold text-text-main">Ask Gemini</h3>
         </div>

         <div className="flex-1 overflow-y-auto mb-4 bg-background/50 rounded-lg p-4 text-sm border border-border min-h-[200px]">
            {answer ? (
                <div className="prose prose-sm text-text-main dark:prose-invert">
                    <ReactMarkdown>{answer}</ReactMarkdown>
                </div>
            ) : (
                <div className="text-text-muted text-center mt-10">
                    {isAsking ? 'Thinking...' : 'Ask a question about this repository.'}
                </div>
            )}
         </div>

         <form onSubmit={handleAsk} className="relative">
             <input 
                type="text" 
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g. How does auth work?"
                className="w-full bg-background border border-border rounded-lg px-4 py-3 text-sm text-text-main focus:border-primary focus:ring-1 focus:ring-primary outline-none pr-10"
             />
             <button 
                type="submit" 
                disabled={isAsking || !question.trim()}
                className="absolute right-2 top-2.5 text-primary hover:text-text-main disabled:opacity-50 transition-colors"
             >
                <Sparkles className="w-5 h-5" />
             </button>
         </form>
      </div>
    </div>
  );
};

export default AIInsights;