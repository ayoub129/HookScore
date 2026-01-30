import type { AnalyzeRequest, AnalyzeResponse, Settings, StoredAnalysis } from '../types';

const MESSAGE_ANALYZE = 'analyze';
const MESSAGE_GET_SELECTED_TEXT = 'getSelectedText';
const MESSAGE_GET_SETTINGS = 'getSettings';
const MESSAGE_SAVE_SETTINGS = 'saveSettings';
const MESSAGE_GET_HISTORY = 'getHistory';

function sendMessage<T>(type: string, payload?: unknown): Promise<T> {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage({ type, payload }, (response: { success: boolean; error?: string; data?: T; text?: string; settings?: Settings; history?: StoredAnalysis[] }) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      if (!response?.success) {
        reject(new Error(response?.error ?? 'Unknown error'));
        return;
      }
      if (type === MESSAGE_ANALYZE) resolve(response.data as T);
      else if (type === MESSAGE_GET_SELECTED_TEXT) resolve(response.text as T);
      else if (type === MESSAGE_GET_SETTINGS) resolve(response.settings as T);
      else if (type === MESSAGE_GET_HISTORY) resolve(response.history as T);
      else resolve(response as T);
    });
  });
}

export async function analyze(request: AnalyzeRequest): Promise<AnalyzeResponse> {
  return sendMessage<AnalyzeResponse>(MESSAGE_ANALYZE, request);
}

export async function getSelectedText(): Promise<string> {
  return sendMessage<string>(MESSAGE_GET_SELECTED_TEXT);
}

export async function getSettings(): Promise<Settings> {
  return sendMessage<Settings>(MESSAGE_GET_SETTINGS);
}

export async function saveSettings(settings: Settings): Promise<void> {
  return sendMessage<void>(MESSAGE_SAVE_SETTINGS, settings);
}

export async function getHistory(): Promise<StoredAnalysis[]> {
  return sendMessage<StoredAnalysis[]>(MESSAGE_GET_HISTORY);
}
