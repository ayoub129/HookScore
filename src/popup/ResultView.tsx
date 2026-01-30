import { useState, useCallback } from 'react';
import type { AnalyzeResponse } from '../types';

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, [text]);
  return (
    <button type="button" className={`copy-btn ${copied ? 'copied' : ''}`} onClick={copy}>
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

export function ResultView({ result }: { result: AnalyzeResponse }) {
  const scoreClass = result.score >= 70 ? 'score-high' : result.score >= 40 ? 'score-mid' : 'score-low';
  return (
    <div className="card" style={{ marginTop: '12px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
        <div className={`score-circle ${scoreClass}`}>{result.score}</div>
        <div>
          <div className="label">Score</div>
          <div style={{ fontWeight: 600 }}>{result.type}</div>
        </div>
      </div>
      <div style={{ marginBottom: '12px' }}>
        <div className="label">What works / What doesn’t</div>
        <ul className="reasons-list">
          {(result.reasons ?? []).slice(0, 4).map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      </div>
      <div style={{ marginBottom: '12px' }}>
        <div className="label">Improved rewrites</div>
        {(result.rewrites ?? []).slice(0, 3).map((rewrite, i) => (
          <div key={i} className="rewrite-row">
            <span className="rewrite-text">{rewrite}</span>
            <CopyButton text={rewrite} />
          </div>
        ))}
      </div>
      <div>
        <div className="label">Best version</div>
        <div className="best-row">
          <span className="best-text">{result.best ?? ''}</span>
          <CopyButton text={result.best ?? ''} />
        </div>
      </div>
    </div>
  );
}
