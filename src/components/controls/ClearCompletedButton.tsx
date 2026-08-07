import { useConfirm } from '@/context/ConfirmContext';
import { useToast } from '@/context/ToastContext';
import styles from './ClearCompletedButton.module.css';

interface ClearCompletedButtonProps {
  completedCount: number;
  onClear: () => void;
}

export function ClearCompletedButton({
  completedCount,
  onClear,
}: ClearCompletedButtonProps) {
  const confirm = useConfirm();
  const { showToast } = useToast();

  const handleClick = async () => {
    if (completedCount === 0) {
      showToast('No completed tasks to clear.', 'info');
      return;
    }

    const confirmed = await confirm({
      title: 'Clear completed tasks?',
      message: `This will permanently delete ${completedCount} completed task(s). This action cannot be undone.`,
      confirmLabel: 'Clear',
      danger: true,
    });

    if (confirmed) {
      onClear();
    }
  };

  return (
    <button type="button" className={styles.button} onClick={handleClick}>
      Clear Completed
    </button>
  );
}
