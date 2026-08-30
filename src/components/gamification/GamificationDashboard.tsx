import { useEffect, useState, useCallback } from 'react';
import { Trophy } from 'lucide-react';
import { gamificationApi, type GamificationProfile } from '@/api/client';
import { XpBar } from './XpBar';
import { StreakCard } from './StreakCard';
import { AchievementsList } from './AchievementsList';
import { DailyGoal } from './DailyGoal';
import { LevelBadge } from './LevelBadge';
import styles from './GamificationDashboard.module.css';

export function GamificationDashboard() {
  const [profile, setProfile] = useState<GamificationProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [newAchievement, setNewAchievement] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    try {
      const data = await gamificationApi.getProfile();
      setProfile(data);
    } catch {
      // Server not available - show default state
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
    const interval = setInterval(fetchProfile, 10000); // Refresh every 10s
    return () => clearInterval(interval);
  }, [fetchProfile]);

  const handleClaimGoal = async () => {
    try {
      const result = await gamificationApi.claimDailyGoal();
      if (result.achievementsUnlocked?.length > 0) {
        setNewAchievement(result.achievementsUnlocked[0].name);
        setTimeout(() => setNewAchievement(null), 3000);
      }
      fetchProfile();
    } catch { /* ignore */ }
  };

  if (loading) {
    return (
      <section className={styles.dashboard}>
        <div className={styles.loading}>
          <div className={styles.loadingPulse} />
          <span>Loading gamification...</span>
        </div>
      </section>
    );
  }

  if (!profile) {
    return (
      <section className={styles.dashboard}>
        <div className={styles.header}>
          <h2 className={styles.title}>
            <Trophy size={22} /> Achievement Center
          </h2>
          <p className={styles.subtitle}>Complete tasks to earn XP and unlock achievements</p>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.dashboard}>
      {newAchievement && (
        <div className={styles.achievementToast}>
          🎉 Achievement Unlocked: {newAchievement}!
        </div>
      )}

      <div className={styles.header}>
        <h2 className={styles.title}>
          <span aria-hidden="true">🏆</span> Achievement Center
        </h2>
      </div>

      <div className={styles.topRow}>
        <LevelBadge level={profile.level} />
        <XpBar
          currentXp={profile.progressToNextLevel}
          targetXp={profile.xpForNextLevel - profile.xpForCurrentLevel}
          level={profile.level}
          totalXp={profile.xp}
        />
      </div>

      <div className={styles.statsRow}>
        <StreakCard current={profile.currentStreak} longest={profile.longestStreak} />
        <DailyGoal
          completed={profile.dailyGoal.completed}
          target={profile.dailyGoal.target}
          bonusXp={profile.dailyGoal.bonusXp}
          achieved={profile.dailyGoal.achieved}
          onClaim={handleClaimGoal}
        />
      </div>

      <AchievementsList achievements={profile.achievements} />
    </section>
  );
}
