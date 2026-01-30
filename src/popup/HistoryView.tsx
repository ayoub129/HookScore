import type { StoredAnalysis } from '../types';

export function HistoryView({ history, onSelect }: { history: StoredAnalysis[]; onSelect: (r: StoredAnalysis) => void }) {
  if (!history.length) {
    return <p className="empty-state">No analyses yet. Run an analysis from the Analyze tab.</p>;
  }
  return (
    <div>
      {history.map((entry) => (
        <div key={entry.id} className="card" style={{ cursor: 'pointer' }} onClick={() => onSelect(entry)}>
          <div className="label">
            {entry.request.platform} · {entry.request.tone}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>
            {entry.request.text.slice(0, 60)}
            {entry.request.text.length > 60 ? '…' : ''}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className={`score-circle ${entry.response.score >= 70 ? 'score-high' : entry.response.score >= 40 ? 'score-mid' : 'score-low'}`} style={{ width: 32, height: 32, fontSize: 12 }}>
              {entry.response.score}
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              {new Date(entry.timestamp).toLocaleString()}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
