export type Platform = 'tiktok' | 'instagram' | 'youtube' | 'x' | 'linkedin';
export type Tone = 'neutral' | 'bold' | 'funny' | 'luxury';

export interface AnalyzeRequest {
  text: string;
  platform: Platform;
  tone: Tone;
}

export interface AnalyzeResponse {
  score: number;
  type: string;
  reasons: string[];
  rewrites: string[];
  best: string;
  creditsRemaining?: number;
}

export interface StoredAnalysis {
  id: string;
  timestamp: number;
  request: AnalyzeRequest;
  response: AnalyzeResponse;
}

export interface Settings {
  apiBaseUrl: string;
}

export const DEFAULT_API_BASE = 'https://api.myapp.com';
export const MAX_HISTORY = 20;
export const STORAGE_KEYS = {
  history: 'hookscore_history',
  settings: 'hookscore_settings',
} as const;
