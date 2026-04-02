import styles from './FooterActions.module.css';

interface Props {
  loading: 'suggest' | 'apply' | 'submit' | null;
  error: string | null;
  taleText: string;
  hasIterated: boolean;
  hasDecisionsPending: boolean;
  getSuggestions: () => void;
  applyDecisions: () => void;
  submitTale: () => void;
  retry: () => void;
}

export function FooterActions({
  loading,
  error,
  taleText,
  hasIterated,
  hasDecisionsPending,
  getSuggestions,
  applyDecisions,
  submitTale,
  retry,
}: Props) {
  const isLoading = loading !== null;

  return (
    <div className={styles.footer}>
      {error && (
        <div className={styles.errorBanner}>
          <span>{error}</span>
          <button className={styles.retryBtn} onClick={retry}>
            Retry
          </button>
        </div>
      )}

      <div className={styles.actions}>
        <button
          className={`${styles.btn} ${styles.primaryBtn}`}
          disabled={isLoading || taleText.trim() === ''}
          onClick={getSuggestions}
        >
          {loading === 'suggest' ? (
            <span className={styles.spinner} />
          ) : null}
          Get AI Suggestions
        </button>

        {hasDecisionsPending && (
          <button
            className={`${styles.btn} ${styles.secondaryBtn}`}
            disabled={isLoading}
            onClick={applyDecisions}
          >
            {loading === 'apply' ? (
              <span className={styles.spinner} />
            ) : null}
            Apply Decisions
          </button>
        )}

        <button
          className={`${styles.btn} ${styles.submitBtn}`}
          disabled={!hasIterated || isLoading}
          onClick={submitTale}
        >
          {loading === 'submit' ? (
            <span className={styles.spinner} />
          ) : null}
          Submit
        </button>
      </div>
    </div>
  );
}
