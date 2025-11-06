export interface UserStats {
  totalPoints: number;
  currentStreak: number;
  longestStreak: number;
  level: number;
  tasksCompleted: number;
  lastCompletionDate: Date | null;
  achievements: string[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  points: number;
  unlocked: boolean;
}

export const ACHIEVEMENTS: Omit<Achievement, 'unlocked'>[] = [
  {
    id: 'first_task',
    title: 'Getting Started',
    description: 'Complete your first task',
    icon: '🎯',
    points: 10
  },
  {
    id: 'streak_7',
    title: 'Week Warrior',
    description: 'Maintain a 7-day streak',
    icon: '🔥',
    points: 50
  },
  {
    id: 'streak_30',
    title: 'Monthly Master',
    description: 'Maintain a 30-day streak',
    icon: '⭐',
    points: 200
  },
  {
    id: 'tasks_10',
    title: 'Task Tackler',
    description: 'Complete 10 tasks',
    icon: '💪',
    points: 25
  },
  {
    id: 'tasks_50',
    title: 'Productivity Pro',
    description: 'Complete 50 tasks',
    icon: '🚀',
    points: 100
  },
  {
    id: 'tasks_100',
    title: 'Century Club',
    description: 'Complete 100 tasks',
    icon: '👑',
    points: 250
  },
  {
    id: 'pomodoro_10',
    title: 'Focus Master',
    description: 'Complete 10 Pomodoro sessions',
    icon: '🍅',
    points: 50
  },
  {
    id: 'early_bird',
    title: 'Early Bird',
    description: 'Complete a task before 8 AM',
    icon: '🌅',
    points: 30
  },
  {
    id: 'night_owl',
    title: 'Night Owl',
    description: 'Complete a task after 10 PM',
    icon: '🦉',
    points: 30
  }
];

export function calculateLevel(points: number): number {
  // Level = floor(points / 100) + 1
  return Math.floor(points / 100) + 1;
}

export function getPointsForNextLevel(currentLevel: number): number {
  return currentLevel * 100;
}

export function getTaskPoints(priority: string): number {
  switch (priority) {
    case 'high':
      return 15;
    case 'medium':
      return 10;
    case 'low':
      return 5;
    default:
      return 10;
  }
}

export function checkAchievements(stats: UserStats, totalPomodoros: number): string[] {
  const newAchievements: string[] = [];

  // First task
  if (stats.tasksCompleted === 1 && !stats.achievements.includes('first_task')) {
    newAchievements.push('first_task');
  }

  // Streak achievements
  if (stats.currentStreak >= 7 && !stats.achievements.includes('streak_7')) {
    newAchievements.push('streak_7');
  }
  if (stats.currentStreak >= 30 && !stats.achievements.includes('streak_30')) {
    newAchievements.push('streak_30');
  }

  // Task count achievements
  if (stats.tasksCompleted >= 10 && !stats.achievements.includes('tasks_10')) {
    newAchievements.push('tasks_10');
  }
  if (stats.tasksCompleted >= 50 && !stats.achievements.includes('tasks_50')) {
    newAchievements.push('tasks_50');
  }
  if (stats.tasksCompleted >= 100 && !stats.achievements.includes('tasks_100')) {
    newAchievements.push('tasks_100');
  }

  // Pomodoro achievement
  if (totalPomodoros >= 10 && !stats.achievements.includes('pomodoro_10')) {
    newAchievements.push('pomodoro_10');
  }

  return newAchievements;
}

export function updateStreak(lastCompletionDate: Date | null): { currentStreak: number; longestStreak: number; lastCompletionDate: Date } {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (!lastCompletionDate) {
    return {
      currentStreak: 1,
      longestStreak: 1,
      lastCompletionDate: today
    };
  }

  const lastDate = new Date(lastCompletionDate);
  const lastDateOnly = new Date(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate());
  const diffDays = Math.floor((today.getTime() - lastDateOnly.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    // Same day, no change to streak
    return {
      currentStreak: 1, // Will be updated by caller
      longestStreak: 1, // Will be updated by caller
      lastCompletionDate: today
    };
  } else if (diffDays === 1) {
    // Consecutive day, increment streak
    return {
      currentStreak: 1, // Will be incremented by caller
      longestStreak: 1, // Will be updated by caller
      lastCompletionDate: today
    };
  } else {
    // Streak broken, reset to 1
    return {
      currentStreak: 1,
      longestStreak: 1, // Caller will keep previous longest
      lastCompletionDate: today
    };
  }
}
