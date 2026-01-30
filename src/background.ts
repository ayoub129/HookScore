import type { AnalyzeRequest, AnalyzeResponse, StoredAnalysis, Settings } from './types';
import { DEFAULT_API_BASE, MAX_HISTORY, STORAGE_KEYS } from './types';

const MESSAGE_ANALYZE = 'analyze';
const MESSAGE_GET_SELECTED_TEXT = 'getSelectedText';
const MESSAGE_GET_SETTINGS = 'getSettings';
const MESSAGE_SAVE_SETTINGS = 'saveSettings';
const MESSAGE_GET_HISTORY = 'getHistory';

async function getSettings(): Promise<Settings> {
  const result = await chrome.storage.local.get(STORAGE_KEYS.settings);
  const stored = result[STORAGE_KEYS.settings] as Partial<Settings> | undefined;
  return {
    apiBaseUrl: stored?.apiBaseUrl ?? DEFAULT_API_BASE,
  };
}

async function saveSettings(settings: Settings): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.settings]: settings });
}

async function callAnalyzeApi(url: string, body: AnalyzeRequest): Promise<AnalyzeResponse> {
  const res = await fetch(`${url.replace(/\/$/, '')}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json() as Promise<AnalyzeResponse>;
}

function getMockResponse(request: AnalyzeRequest): AnalyzeResponse {
  const { text, platform, tone } = request;
  const len = text.length;
  const score = Math.min(100, Math.max(0, 45 + Math.floor(len / 5) + (tone === 'bold' ? 10 : 0)));
  return {
    score,
    type: len > 80 ? 'Story hook' : len > 40 ? 'Caption hook' : 'Punchy hook',
    reasons: [
      `${len <= 60 ? 'Short and scannable' : 'Good length'} for ${platform}.`,
      tone !== 'neutral' ? `${tone} tone fits the platform.` : 'Neutral tone is safe but consider more personality.',
      'First line could be stronger to stop the scroll.',
      'Add a clear CTA or curiosity gap to improve completion.',
    ],
    rewrites: [
      `${text.slice(0, 50)}${text.length > 50 ? '…' : ''} — Here's what nobody tells you.`,
      `Stop scrolling. ${text.slice(0, 40)}${text.length > 40 ? '…' : ''}`,
      `Why ${platform} creators are stealing this: ${text.slice(0, 35)}${text.length > 35 ? '…' : ''}`,
    ],
    best: `[${tone}] ${text.slice(0, 60)}${text.length > 60 ? '…' : ''} — Try this and watch the difference.`,
    creditsRemaining: 42,
  };
}

async function appendHistory(entry: StoredAnalysis): Promise<void> {
  const result = await chrome.storage.local.get(STORAGE_KEYS.history);
  let history: StoredAnalysis[] = result[STORAGE_KEYS.history] ?? [];
  history = [entry, ...history].slice(0, MAX_HISTORY);
  await chrome.storage.local.set({ [STORAGE_KEYS.history]: history });
}

chrome.runtime.onMessage.addListener(
  (
    message: { type: string; payload?: unknown },
    _sender: chrome.runtime.MessageSender,
    sendResponse: (response: unknown) => void
  ) => {
    const handle = async () => {
      try {
        if (message.type === MESSAGE_ANALYZE) {
          const payload = message.payload as AnalyzeRequest;
          const settings = await getSettings();
          let response: AnalyzeResponse;
          try {
            response = await callAnalyzeApi(settings.apiBaseUrl, payload);
          } catch {
            response = getMockResponse(payload);
          }
          const entry: StoredAnalysis = {
            id: crypto.randomUUID(),
            timestamp: Date.now(),
            request: payload,
            response,
          };
          await appendHistory(entry);
          return { success: true, data: response };
        }
        if (message.type === MESSAGE_GET_SELECTED_TEXT) {
          const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
          if (!tab?.id) return { success: false, error: 'No active tab' };
          const results = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => window.getSelection()?.toString()?.trim() ?? '',
          });
          const text = results?.[0]?.result ?? '';
          return { success: true, text };
        }
        if (message.type === MESSAGE_GET_SETTINGS) {
          const settings = await getSettings();
          return { success: true, settings };
        }
        if (message.type === MESSAGE_SAVE_SETTINGS) {
          const settings = message.payload as Settings;
          await saveSettings(settings);
          return { success: true };
        }
        if (message.type === MESSAGE_GET_HISTORY) {
          const result = await chrome.storage.local.get(STORAGE_KEYS.history);
          const history: StoredAnalysis[] = result[STORAGE_KEYS.history] ?? [];
          return { success: true, history };
        }
        return { success: false, error: 'Unknown message type' };
      } catch (err) {
        const error = err instanceof Error ? err.message : String(err);
        return { success: false, error };
      }
    };
    handle().then(sendResponse);
    return true;
  }
);
