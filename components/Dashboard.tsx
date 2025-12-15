import React, { useState } from 'react';
import { RepoData } from '../types';
import FileTreeMap from './FileTreeMap';
import FileRouteMap from './FileRouteMap';
import StatsCharts from './StatsCharts';
import AIInsights from './AIInsights';
import { GitBranch, Star, Eye, Share2, FileCode, BarChart2, BrainCircuit, Network } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

interface DashboardProps {
  data: RepoData;
  onReset: () => void;
}

type Tab = 'visualize' | 'routemap' | 'stats' | 'ai';

const Dashboard: React.FC<DashboardProps> = ({ data, onReset }) => {
  const [activeTab, setActiveTab] = useState<Tab>('visualize');

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface p-6 rounded-2xl border border-border shadow-sm">
        <div className="flex items-center gap-4">
            <img src={data.details.owner.avatar_url} alt={data.details.owner.login} className="w-16 h-16 rounded-xl shadow-md border border-border" />
            <div>
                <h1 className="text-2xl font-bold text-text-main tracking-tight flex items-center gap-2">
                    {data.details.name}
                    <span className="text-sm font-normal text-text-muted bg-highlight/5 px-2 py-0.5 rounded-full border border-border">
                        {data.details.private ? 'Private' : 'Public'}
                    </span>
                </h1>
                <p className="text-text-muted text-sm mt-1 max-w-xl line-clamp-2">{data.details.description || 'No description available.'}</p>
                <div className="flex items-center gap-4 mt-3 text-xs text-text-muted font-mono">
                    <span className="flex items-center hover:text-text-main transition-colors"><Star className="w-3 h-3 mr-1" /> {data.details.stargazers_count} stars</span>
                    <span className="flex items-center hover:text-text-main transition-colors"><GitBranch className="w-3 h-3 mr-1" /> {data.details.forks_count} forks</span>
                    <span className="flex items-center hover:text-text-main transition-colors"><Eye className="w-3 h-3 mr-1" /> {data.details.open_issues_count} issues</span>
                </div>
            </div>
        </div>
        <div className="flex flex-wrap gap-2 self-start md:self-center">
             <ThemeToggle />
             <a href={data.details.html_url} target="_blank" rel="noopener noreferrer" className="p-2 bg-highlight/5 hover:bg-highlight/10 rounded-lg text-text-muted hover:text-text-main transition-colors border border-border">
                <Share2 className="w-5 h-5" />
             </a>
             <button onClick={onReset} className="px-4 py-2 bg-highlight/5 hover:bg-red-500/10 hover:text-red-500 rounded-lg text-sm text-text-muted transition-colors border border-border hover:border-red-500/20">
                Analyze Another
             </button>
        </div>
      </header>

      {/* Navigation */}
      <nav className="flex gap-2 border-b border-border pb-1 overflow-x-auto">
        <button 
            onClick={() => setActiveTab('visualize')}
            className={`flex items-center gap-2 px-6 py-3 rounded-t-lg text-sm font-medium transition-all ${activeTab === 'visualize' ? 'bg-surface text-text-main border-t border-x border-border border-b-surface mb-[-1px] z-10' : 'text-text-muted hover:text-text-main hover:bg-highlight/5'}`}
        >
            <FileCode className="w-4 h-4" />
            File Map
        </button>
        <button 
            onClick={() => setActiveTab('routemap')}
            className={`flex items-center gap-2 px-6 py-3 rounded-t-lg text-sm font-medium transition-all ${activeTab === 'routemap' ? 'bg-surface text-text-main border-t border-x border-border border-b-surface mb-[-1px] z-10' : 'text-text-muted hover:text-text-main hover:bg-highlight/5'}`}
        >
            <Network className="w-4 h-4" />
            Route Map
        </button>
        <button 
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-2 px-6 py-3 rounded-t-lg text-sm font-medium transition-all ${activeTab === 'stats' ? 'bg-surface text-text-main border-t border-x border-border border-b-surface mb-[-1px] z-10' : 'text-text-muted hover:text-text-main hover:bg-highlight/5'}`}
        >
            <BarChart2 className="w-4 h-4" />
            Statistics
        </button>
         <button 
            onClick={() => setActiveTab('ai')}
            className={`flex items-center gap-2 px-6 py-3 rounded-t-lg text-sm font-medium transition-all ${activeTab === 'ai' ? 'bg-surface text-text-main border-t border-x border-border border-b-surface mb-[-1px] z-10' : 'text-text-muted hover:text-text-main hover:bg-highlight/5'}`}
        >
            <BrainCircuit className="w-4 h-4" />
            AI Insights
        </button>
      </nav>

      {/* Content Area */}
      <div className="min-h-[600px] animate-in fade-in slide-in-from-bottom-4 duration-500">
        {activeTab === 'visualize' && (
            <div className="bg-surface rounded-b-xl rounded-tr-xl p-1 border border-border h-[600px] shadow-sm">
                 <FileTreeMap tree={data.tree} height={590} />
            </div>
        )}
        {activeTab === 'routemap' && (
            <div className="bg-surface rounded-b-xl rounded-tr-xl p-1 border border-border h-[600px] shadow-sm">
                 <FileRouteMap tree={data.tree} height={590} />
            </div>
        )}
        {activeTab === 'stats' && (
            <StatsCharts languages={data.languages} />
        )}
        {activeTab === 'ai' && (
            <AIInsights repoData={data} />
        )}
      </div>
    </div>
  );
};

export default Dashboard;