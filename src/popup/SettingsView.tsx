import { useState, useEffect } from 'react';
import type { Settings as SettingsType, AnalyzeResponse } from '../types';
import { DEFAULT_API_BASE } from '../types';

export function SettingsView({
  settings,
  onSave,
  lastResult,
}: {
  settings: SettingsType | null;
  onSave: (s: SettingsType) => Promise<void>;
  lastResult: AnalyzeResponse | null;
}) {
  const [apiBaseUrl, setApiBaseUrl] = useState(settings?.apiBaseUrl ?? DEFAULT_API_BASE);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setApiBaseUrl(settings?.apiBaseUrl ?? DEFAULT_API_BASE);
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({ apiBaseUrl: apiBaseUrl.trim() || DEFAULT_API_BASE });
    } finally {
      setSaving(false);
    }
  };

  const creditsRemaining = lastResult?.creditsRemaining;

  return (
    <div className="card">
      <label className="label">API base URL</label>
      <input
        type="url"
        value={apiBaseUrl}
        onChange={(e) => setApiBaseUrl(e.target.value)}
        placeholder={DEFAULT_API_BASE}
        style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)', marginBottom: '8px' }}
      />
      <button type="button" className="btn-primary" onClick={handleSave} disabled={saving}>
        {saving ? 'Saving…' : 'Save'}
      </button>
      {typeof creditsRemaining === 'number' && (
        <p style={{ marginTop: '12px', color: 'var(--text-muted)', fontSize: '12px' }}>
          Free credits remaining: {creditsRemaining}
        </p>
      )}
    </div>
  );
}
