import { useState, useEffect } from "react";
import type { UserStats } from "@shared/gamification";
import { 
  getTaskPoints, 
  checkAchievements, 
  updateStreak,
  calculateLevel 
} from "@shared/gamification";

const STORAGE_KEY = "taskflow_gamification_stats";

const DEFAULT_STATS: UserStats = {
  totalPoints: 0,
  currentStreak: 0,
  longestStreak: 0,
  level: 1,
  tasksCompleted: 0,
  lastCompletionDate: null,
  achievements: [],
};

export function useGamification() {
  const [stats, setStats] = useState<UserStats>(DEFAULT_STATS);
  const [newAchievements, setNewAchievements] = useState<string[]>([]);

  // Load stats from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setStats({
          ...parsed,
          lastCompletionDate: parsed.lastCompletionDate ? new Date(parsed.lastCompletionDate) : null,
        });
      } catch (error) {
        console.error("Failed to parse gamification stats:", error);
      }
    }
  }, []);

  // Save stats to localStorage whenever they change
  const saveStats = (newStats: UserStats) => {
    setStats(newStats);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newStats));
  };

  const onTaskCompleted = (priority: string, totalPomodoros: number) => {
    const points = getTaskPoints(priority);
    const streakUpdate = updateStreak(stats.lastCompletionDate);
    
    // Update streak
    let newCurrentStreak = stats.currentStreak;
    if (!stats.lastCompletionDate) {
      newCurrentStreak = 1;
    } else {
      const lastDate = new Date(stats.lastCompletionDate);
      const today = new Date();
      const lastDateOnly = new Date(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate());
      const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const diffDays = Math.floor((todayOnly.getTime() - lastDateOnly.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) {
        // Same day, keep current streak
        newCurrentStreak = stats.currentStreak;
      } else if (diffDays === 1) {
        // Consecutive day
        newCurrentStreak = stats.currentStreak + 1;
      } else {
        // Streak broken
        newCurrentStreak = 1;
      }
    }

    const newLongestStreak = Math.max(stats.longestStreak, newCurrentStreak);
    const newTasksCompleted = stats.tasksCompleted + 1;
    const newTotalPoints = stats.totalPoints + points;
    const newLevel = calculateLevel(newTotalPoints);

    const updatedStats: UserStats = {
      totalPoints: newTotalPoints,
      currentStreak: newCurrentStreak,
      longestStreak: newLongestStreak,
      level: newLevel,
      tasksCompleted: newTasksCompleted,
      lastCompletionDate: streakUpdate.lastCompletionDate,
      achievements: stats.achievements,
    };

    // Check for new achievements
    const unlockedAchievements = checkAchievements(updatedStats, totalPomodoros);
    if (unlockedAchievements.length > 0) {
      updatedStats.achievements = [...stats.achievements, ...unlockedAchievements];
      setNewAchievements(unlockedAchievements);
      
      // Add points for achievements
      const achievementPoints = unlockedAchievements.length * 10; // Bonus points
      updatedStats.totalPoints += achievementPoints;
    }

    saveStats(updatedStats);
    return unlockedAchievements;
  };

  const resetStats = () => {
    saveStats(DEFAULT_STATS);
  };

  return {
    stats,
    onTaskCompleted,
    resetStats,
    newAchievements,
    clearNewAchievements: () => setNewAchievements([]),
  };
}
