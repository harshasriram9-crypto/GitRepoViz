import * as d3 from 'd3';

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  private: boolean;
  owner: {
    login: string;
    avatar_url: string;
  };
  html_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  language: string | null;
  default_branch: string;
  updated_at: string;
}

export interface GitHubTreeItem {
  path: string;
  mode: string;
  type: 'blob' | 'tree';
  sha: string;
  size?: number;
  url: string;
}

export interface LanguageStats {
  [language: string]: number;
}

export interface FileNode {
  name: string;
  path: string;
  size: number;
  type: 'file' | 'folder';
  children?: FileNode[];
  extension?: string;
}

export interface RepoData {
  details: GitHubRepo;
  languages: LanguageStats;
  tree: GitHubTreeItem[];
  readmeContent?: string;
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export interface TreeNode extends d3.HierarchyRectangularNode<FileNode> {}