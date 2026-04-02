import styles from './TaleEditor.module.css';

interface Props {
  taleText: string;
  setText: (text: string) => void;
}

export function TaleEditor({ taleText, setText }: Props) {
  return (
    <div className={styles.container}>
      <textarea
        className={styles.textarea}
        aria-label="Tale text editor"
        value={taleText}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write your tale here... (single paragraph, max 1000 characters)"
        rows={6}
      />
      <div className={styles.charCount}>
        {taleText.length}/1000
      </div>
    </div>
  );
}
