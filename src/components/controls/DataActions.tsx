import { useRef } from 'react';
import type { ChangeEvent } from 'react';
import { useTasksContext } from '@/context/TasksContext';
import { useToast } from '@/context/ToastContext';
import { downloadJson } from '@/utils/download';
import { parseTasksJson } from '@/utils/import';
import styles from './DataActions.module.css';

export function DataActions() {
  const { tasks, importTasks } = useTasksContext();
  const { showToast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    downloadJson('taskmaster-backup.json', tasks);
    showToast('Tasks exported!', 'info');
  };

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const imported = parseTasksJson(text);
      importTasks(imported);
      showToast(`Imported ${imported.length} task(s).`);
    } catch {
      showToast('Import failed: not a valid task file.', 'error');
    }
  };

  return (
    <div className={styles.actions}>
      <button type="button" className={styles.button} onClick={handleExport}>
        Export
      </button>
      <button
        type="button"
        className={styles.button}
        onClick={() => fileRef.current?.click()}
      >
        Import
      </button>
      <input
        ref={fileRef}
        className="visually-hidden"
        type="file"
        accept="application/json,.json"
        onChange={handleImport}
        aria-label="Import tasks from JSON file"
      />
    </div>
  );
}
