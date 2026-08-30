import { useEffect, useState, useCallback } from 'react';
import { Bot, Sparkles } from 'lucide-react';
import { plannerApi, type PlannerTask } from '@/api/client';
import { useTasksContext } from '@/context/TasksContext';
import styles from './DailyPlanner.module.css';

export function DailyPlanner() {
  const [plan, setPlan] = useState<PlannerTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const { tasks } = useTasksContext();

  const fetchPlan = useCallback(async () => {
    try {
      const data = await plannerApi.getTodayPlan();
      setPlan(data);
    } catch {
      setPlan([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPlan();
  }, [fetchPlan, tasks]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'var(--danger)';
    if (score >= 60) return 'var(--warning)';
    if (score >= 40) return 'var(--primary)';
    return 'var(--success)';
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return '🔴';
      case 'medium': return '🟡';
      case 'low': return '🟢';
      default: return '⚪';
    }
  };

  if (loading) {
    return (
      <section className={styles.planner}>
        <div className={styles.loading}>Analyzing your tasks...</div>
      </section>
    );
  }

  if (plan.length === 0) {
    return (
      <section className={styles.planner}>        <div className={styles.header}>
        <h2 className={styles.title}>
          <Bot size={22} /> AI Daily Planner
        </h2>
        <p className={styles.subtitle}>No tasks to plan. Add some tasks first!</p>
      </div>
      </section>
    );
  }

  return (
    <section className={styles.planner}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <h2 className={styles.title}>
            <Bot size={22} /> AI Daily Planner
          </h2>
          <button
            type="button"
            className={styles.expandToggle}
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
          >
            {expanded ? 'Show Top 3' : 'Show All'}
          </button>
        </div>
        <p className={styles.subtitle}>
          Smart suggestions based on urgency, importance, and freshness
        </p>
      </div>

      <div className={styles.list}>
        {(expanded ? plan : plan.slice(0, 3)).map((task, index) => (
          <div key={task.id} className={styles.taskCard}>
            <div className={styles.rank}>#{index + 1}</div>
            <div className={styles.taskInfo}>
              <div className={styles.taskName}>
                {getPriorityIcon(task.priority)} {task.text}
              </div>
              <div className={styles.taskReason}>{task.reason}</div>
              <div className={styles.scoreBar}>
                <div className={styles.scoreTrack}>
                  <div
                    className={styles.scoreFill}
                    style={{
                      width: `${task.score}%`,
                      background: getScoreColor(task.score),
                    }}
                  />
                </div>
                <span className={styles.scoreText}>{Math.round(task.score)}%</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {plan.length > 3 && !expanded && (
        <div className={styles.more}>
          +{plan.length - 3} more tasks scored
        </div>
      )}
    </section>
  );
}
