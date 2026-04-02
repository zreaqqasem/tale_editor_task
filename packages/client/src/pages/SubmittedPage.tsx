import { useNavigate } from 'react-router-dom';
import { useTaleEditorContext } from '../hooks/useTaleEditor';
import styles from './SubmittedPage.module.css';

export function SubmittedPage() {
  const navigate = useNavigate();
  const { reset } = useTaleEditorContext();

  const handleStartNew = () => {
    reset();
    navigate('/');
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>Tale Submitted!</h1>
        <p className={styles.message}>
          Your tale has been successfully submitted. Thank you for your creativity!
        </p>
        <button className={styles.btn} onClick={handleStartNew}>
          Start New Tale
        </button>
      </div>
    </div>
  );
}
