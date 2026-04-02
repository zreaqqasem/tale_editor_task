import { useTaleEditorContext } from '../hooks/useTaleEditor';
import { TaleEditor } from '../components/TaleEditor';
import { SuggestionsPanel } from '../components/SuggestionsPanel';
import { FooterActions } from '../components/FooterActions';
import styles from './EditorPage.module.css';

export function EditorPage() {
  const editor = useTaleEditorContext();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Tale Editor</h1>
        {editor.iterationCount > 0 && (
          <span className={styles.badge}>Rounds: {editor.iterationCount}</span>
        )}
      </header>

      <TaleEditor taleText={editor.taleText} setText={editor.setText} />

      <SuggestionsPanel
        suggestions={editor.suggestions}
        decisions={editor.decisions}
        evaluation={editor.evaluation}
        suggestionsStale={editor.suggestionsStale}
        decide={editor.decide}
      />

      <FooterActions
        loading={editor.loading}
        error={editor.error}
        taleText={editor.taleText}
        hasIterated={editor.hasIterated}
        hasDecisionsPending={editor.hasDecisionsPending}
        getSuggestions={editor.getSuggestions}
        applyDecisions={editor.applyDecisions}
        submitTale={editor.submitTale}
        retry={editor.retry}
      />
    </div>
  );
}
