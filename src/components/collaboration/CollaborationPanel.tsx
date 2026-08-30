import { useEffect, useState } from 'react';
import { wsClient } from '@/api/client';
import styles from './CollaborationPanel.module.css';

interface Collaborator {
  id: string;
  name: string;
  color: string;
}

interface EditingInfo {
  userId: string;
  userName: string;
  taskId: string;
}

export function CollaborationPanel() {
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [editing, setEditing] = useState<EditingInfo[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Try to connect to WebSocket
    const userColor = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    const userId = `user_${Date.now()}`;
    const userName = 'You';

    wsClient.connect({ id: userId, name: userName, color: userColor });

    const unsub1 = wsClient.on('connected' as any, () => setConnected(true));
    const unsub2 = wsClient.on('collaborators_list', (event) => {
      setCollaborators(event.collaborators || []);
    });
    const unsub3 = wsClient.on('collaborator_joined', (event) => {
      if (event.collaborator) {
        setCollaborators(prev => {
          if (prev.find(c => c.id === event.collaborator.id)) return prev;
          return [...prev, event.collaborator];
        });
      }
    });
    const unsub4 = wsClient.on('collaborator_left', (event) => {
      setCollaborators(prev => prev.filter(c => c.id !== event.collaboratorId));
    });
    const unsub5 = wsClient.on('task_editing', (event: any) => {
      setEditing(prev => {
        const filtered = prev.filter(e => e.userId !== event.userId);
        return [...filtered, { userId: event.userId, userName: event.userName, taskId: event.taskId }];
      });
    });
    const unsub6 = wsClient.on('task_stop_editing', (event: any) => {
      setEditing(prev => prev.filter(e => e.taskId !== event.taskId));
    });

    return () => {
      unsub1(); unsub2(); unsub3(); unsub4(); unsub5(); unsub6();
      wsClient.disconnect();
    };
  }, []);

  return (
    <div className={styles.panel}>
      <div className={styles.status}>
        <span className={`${styles.dot} ${connected ? styles.online : styles.offline}`} />
        <span className={styles.statusText}>
          {connected ? 'Connected' : 'Offline'}
        </span>
      </div>

      {collaborators.length > 0 && (
        <div className={styles.collaborators}>
          <span className={styles.collabLabel}>Online:</span>
          <div className={styles.avatarStack}>
            {collaborators.map(collab => (
              <div
                key={collab.id}
                className={styles.avatar}
                style={{ backgroundColor: collab.color }}
                title={collab.name}
              >
                {collab.name.charAt(0).toUpperCase()}
              </div>
            ))}
          </div>
        </div>
      )}

      {editing.length > 0 && (
        <div className={styles.editingInfo}>
          {editing.map(e => (
            <span key={e.userId} className={styles.editingBadge}>
              ✏️ {e.userName} is editing...
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
