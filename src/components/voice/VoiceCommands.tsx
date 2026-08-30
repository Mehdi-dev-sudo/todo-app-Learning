import { useCallback, useEffect, useRef, useState } from 'react';
import { useTasksContext } from '@/context/TasksContext';
import { useToast } from '@/context/ToastContext';
import styles from './VoiceCommands.module.css';

type VoiceState = 'idle' | 'listening' | 'processing';

export function VoiceCommands() {
  const [state, setState] = useState<VoiceState>('idle');
  const [supported, setSupported] = useState(false);
  const [lastCommand, setLastCommand] = useState('');
  const recognitionRef = useRef<any>(null);
  const { addTask } = useTasksContext();
  const { showToast } = useToast();

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript.toLowerCase().trim();
        setLastCommand(transcript);
        processCommand(transcript);
      };

      recognition.onend = () => {
        setState('idle');
      };

      recognition.onerror = () => {
        setState('idle');
        showToast('Voice recognition error. Try again.', 'error');
      };

      recognitionRef.current = recognition;
    }
  }, [addTask, showToast]);

  const processCommand = useCallback((transcript: string) => {
    setState('processing');

    // Add task command
    const addMatch = transcript.match(/(?:add|create|new task|task)\s+(.+)/i);
    if (addMatch) {
      const taskText = addMatch[1].trim();
      addTask(taskText, 'medium');
      showToast(`Task added: "${taskText}"`, 'success');
      return;
    }

    // Search command
    const searchMatch = transcript.match(/(?:search|find|look for)\s+(.+)/i);
    if (searchMatch) {
      showToast(`Search: "${searchMatch[1]}"`, 'info');
      return;
    }

    showToast(`Command not recognized: "${transcript}"`, 'error');
  }, [addTask, showToast]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (state === 'listening') {
      recognitionRef.current.stop();
      setState('idle');
    } else {
      try {
        recognitionRef.current.start();
        setState('listening');
      } catch {
        showToast('Could not start voice recognition', 'error');
      }
    }
  };

  if (!supported) return null;

  return (
    <div className={styles.wrapper}>
      <button
        type="button"
        className={`${styles.button} ${state === 'listening' ? styles.listening : ''}`}
        onClick={toggleListening}
        aria-label={state === 'listening' ? 'Stop listening' : 'Start voice command'}
        title="Voice commands: 'add [task name]', 'search [query]'"
      >
        <span className={styles.micIcon} aria-hidden="true">
          {state === 'listening' ? '🔴' : '🎤'}
        </span>
        {state === 'listening' && <span className={styles.pulse} />}
      </button>
      {lastCommand && (
        <div className={styles.feedback}>
          Last: "{lastCommand}"
        </div>
      )}
    </div>
  );
}
