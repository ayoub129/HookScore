import { useState, useEffect } from 'react';
import type { Platform, Tone, AnalyzeResponse, Settings as SettingsType } from '../types';
import { analyze, getSelectedText, getSettings, saveSettings, getHistory } from './api';
import type { StoredAnalysis } from '../types';
import { ResultView } from './ResultView';
import { SettingsView } from './SettingsView';
import { HistoryView } from './HistoryView';

type Tab = 'analyzer' | 'history' | 'settings';

export default function App() {
  const [tab, setTab] = useState<Tab>('analyzer');
  const [text, setText] = useState('');
  const [platform, setPlatform] = useState<Platform>('instagram');
  const [tone, setTone] = useState<Tone>('neutral');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [history, setHistory] = useState<StoredAnalysis[]>([]);
  const [settings, setSettings] = useState<SettingsType | null>(null);

  useEffect(() => {
    getHistory().then(setHistory).catch(() => setHistory([]));
    getSettings().then(setSettings).catch(() => {});
  }, [tab, result]);

  const handleUseSelectedText = async () => {
    setError(null);
    try {
      const selected = await getSelectedText();
      if (selected) setText(selected);
      else setError('No text selected on the page.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not get selection.');
    }
  };

  const handleAnalyze = async () => {
    const trimmed = text.trim();
    if (!trimmed) {
      setError('Enter or paste a hook/caption.');
      return;
    }
    setError(null);
    setLoading(true);
    setResult(null);
    try {
      const data = await analyze({ text: trimmed, platform, tone });
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (next: SettingsType) => {
    await saveSettings(next);
    setSettings(next);
  };

  return (
    <>
      <nav className="tabs">
        <button type="button" className={`tab ${tab === 'analyzer' ? 'active' : ''}`} onClick={() => setTab('analyzer')}>
          Analyze
        </button>
        <button type="button" className={`tab ${tab === 'history' ? 'active' : ''}`} onClick={() => setTab('history')}>
          History
        </button>
        <button type="button" className={`tab ${tab === 'settings' ? 'active' : ''}`} onClick={() => setTab('settings')}>
          Settings
        </button>
      </nav>

      {tab === 'analyzer' && (
        <main className="panel">
          <div className="card">
            <label className="label">Hook / Caption</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your hook or caption..."
              rows={4}
              style={{ width: '100%', resize: 'vertical', padding: '8px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)' }}
            />
            <button type="button" className="btn-secondary" onClick={handleUseSelectedText} style={{ marginTop: '8px' }}>
              Use Selected Text
            </button>
          </div>
          <div className="card">
            <label className="label">Platform</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value as Platform)}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)' }}
            >
              <option value="tiktok">TikTok</option>
              <option value="instagram">Instagram</option>
              <option value="youtube">YouTube</option>
              <option value="x">X</option>
              <option value="linkedin">LinkedIn</option>
            </select>
          </div>
          <div className="card">
            <label className="label">Tone</label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as Tone)}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)' }}
            >
              <option value="neutral">Neutral</option>
              <option value="bold">Bold</option>
              <option value="funny">Funny</option>
              <option value="luxury">Luxury</option>
            </select>
          </div>
          {error && <p className="error-msg">{error}</p>}
          <button type="button" className="btn-primary" onClick={handleAnalyze} disabled={loading}>
            {loading ? (
              <>
                <span className="loading-spinner" style={{ display: 'inline-block', marginRight: '8px', verticalAlign: 'middle' }} />
                Analyzing…
              </>
            ) : (
              'Analyze'
            )}
          </button>
          {result && <ResultView result={result} />}
        </main>
      )}

      {tab === 'history' && (
        <main className="panel">
          <HistoryView history={history} onSelect={(r) => { setResult(r.response); setTab('analyzer'); }} />
        </main>
      )}

      {tab === 'settings' && (
        <main className="panel">
          <SettingsView settings={settings} onSave={handleSaveSettings} lastResult={result} />
        </main>
      )}
    </>
  );
}
