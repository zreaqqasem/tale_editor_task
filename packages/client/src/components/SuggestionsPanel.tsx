import { useState, useEffect } from 'react';
import type { Suggestion, Evaluation, SuggestionDecision } from '../types';
import styles from './SuggestionsPanel.module.css';

interface Props {
  suggestions: Suggestion[];
  decisions: Record<string, SuggestionDecision>;
  evaluation: Evaluation | null;
  suggestionsStale: boolean;
  decide: (sid: string, action: 'approve' | 'reject') => void;
}

export function SuggestionsPanel({ suggestions, decisions, evaluation, suggestionsStale, decide }: Props) {
  const [focusedIndex, setFocusedIndex] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't capture keys when user is typing in textarea or input
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (suggestions[focusedIndex]) {
          decide(suggestions[focusedIndex].sid, 'approve');
        }
      } else if (e.key === 'Escape') {
        if (suggestions[focusedIndex]) {
          decide(suggestions[focusedIndex].sid, 'reject');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusedIndex, suggestions, decide]);

  if (suggestions.length === 0) return null;

  return (
    <div className={styles.panel}>
      {suggestionsStale && (
        <div className={styles.staleBanner}>
          ⚠ Suggestions may be outdated — the tale has changed.
        </div>
      )}

      {evaluation && (
        <div className={styles.evaluation}>
          <h3 className={styles.evalTitle}>Evaluation</h3>
          <div className={styles.metrics}>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>Clarity</span>
              <span className={styles.metricValue}>{Math.round(evaluation.clarity * 100)}%</span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>Tone</span>
              <span className={styles.metricValue}>{Math.round(evaluation.tone * 100)}%</span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>Originality</span>
              <span className={styles.metricValue}>{Math.round(evaluation.originality * 100)}%</span>
            </div>
          </div>
          {evaluation.comments.length > 0 && (
            <ul className={styles.comments}>
              {evaluation.comments.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <h3 className={styles.suggestionsTitle}>Suggestions</h3>
      <p className={styles.hint}>Use arrow keys to navigate, Enter to approve, Esc to reject</p>
      <ul className={styles.list}>
        {suggestions.map((s, i) => (
          <li
            key={s.sid}
            className={`${styles.item} ${i === focusedIndex ? styles.focused : ''} ${
              decisions[s.sid] === 'approve' ? styles.approved : ''
            } ${decisions[s.sid] === 'reject' ? styles.rejected : ''}`}
          >
            <div className={styles.original}>
              <span className={styles.label}>Original:</span> {s.original}
            </div>
            <div className={styles.proposed}>
              <span className={styles.label}>Proposed:</span> {s.proposed}
            </div>
            <div className={styles.rationale}>
              <span className={styles.label}>Why:</span> {s.rationale}
            </div>
            <div className={styles.actions}>
              <button
                className={`${styles.btn} ${styles.approveBtn} ${decisions[s.sid] === 'approve' ? styles.active : ''}`}
                onClick={() => decide(s.sid, 'approve')}
              >
                Approve
              </button>
              <button
                className={`${styles.btn} ${styles.rejectBtn} ${decisions[s.sid] === 'reject' ? styles.active : ''}`}
                onClick={() => decide(s.sid, 'reject')}
              >
                Reject
              </button>
              {decisions[s.sid] !== 'pending' && (
                <span className={styles.decisionBadge}>
                  {decisions[s.sid] === 'approve' ? 'Approved' : 'Rejected'}
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
