import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Trophy,
  Flame,
  Star,
  TrendingUp,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ACHIEVEMENTS, calculateLevel, getPointsForNextLevel, type Achievement } from "@shared/gamification";

interface GamificationPanelProps {
  stats: {
    totalPoints: number;
    currentStreak: number;
    longestStreak: number;
    level: number;
    tasksCompleted: number;
    achievements: string[];
  };
}

export function GamificationPanel({ stats }: GamificationPanelProps) {
  const level = calculateLevel(stats.totalPoints);
  const nextLevelPoints = getPointsForNextLevel(level);
  const currentLevelPoints = (level - 1) * 100;
  const progressToNextLevel = ((stats.totalPoints - currentLevelPoints) / (nextLevelPoints - currentLevelPoints)) * 100;

  const userAchievements: Achievement[] = useMemo(() => {
    return ACHIEVEMENTS.map(ach => ({
      ...ach,
      unlocked: stats.achievements.includes(ach.id)
    }));
  }, [stats.achievements]);

  const unlockedCount = userAchievements.filter(a => a.unlocked).length;

  return (
    <div className="flex items-center gap-2">
      <Popover>
        <PopoverTrigger asChild>
          <Button 
            variant="ghost" 
            size="sm" 
            className="gap-2"
            data-testid="button-gamification-panel"
          >
            <div className="flex items-center gap-1.5">
              <Trophy className="h-4 w-4 text-chart-1" />
              <span className="text-sm font-medium">{stats.totalPoints}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Star className="h-4 w-4 text-chart-3" />
              <span className="text-sm font-medium">L{level}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Flame className="h-4 w-4 text-destructive" />
              <span className="text-sm font-medium">{stats.currentStreak}</span>
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-96" align="end">
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-lg mb-2">Your Progress</h3>
              <div className="grid grid-cols-2 gap-3">
                <Card className="p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Trophy className="h-4 w-4 text-chart-1" />
                    <span className="text-xs text-muted-foreground">Points</span>
                  </div>
                  <p className="text-2xl font-bold">{stats.totalPoints}</p>
                </Card>
                <Card className="p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Star className="h-4 w-4 text-chart-3" />
                    <span className="text-xs text-muted-foreground">Level</span>
                  </div>
                  <p className="text-2xl font-bold">{level}</p>
                </Card>
                <Card className="p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Flame className="h-4 w-4 text-destructive" />
                    <span className="text-xs text-muted-foreground">Streak</span>
                  </div>
                  <p className="text-2xl font-bold">{stats.currentStreak} 🔥</p>
                </Card>
                <Card className="p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <TrendingUp className="h-4 w-4 text-chart-2" />
                    <span className="text-xs text-muted-foreground">Tasks</span>
                  </div>
                  <p className="text-2xl font-bold">{stats.tasksCompleted}</p>
                </Card>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Next Level</span>
                <span className="text-xs text-muted-foreground">
                  {stats.totalPoints} / {nextLevelPoints}
                </span>
              </div>
              <Progress value={progressToNextLevel} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">
                {nextLevelPoints - stats.totalPoints} points to level {level + 1}
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium">Achievements</h4>
                <Badge variant="secondary">
                  {unlockedCount}/{ACHIEVEMENTS.length}
                </Badge>
              </div>
              <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                {userAchievements.map((achievement) => (
                  <div
                    key={achievement.id}
                    className={`
                      relative p-2 rounded-lg border text-center transition-all
                      ${achievement.unlocked 
                        ? 'bg-primary/5 border-primary/20' 
                        : 'bg-muted/50 border-muted grayscale opacity-50'
                      }
                    `}
                    data-testid={`achievement-${achievement.id}`}
                    title={`${achievement.title}\n${achievement.description}\n${achievement.points} points`}
                  >
                    <div className="text-2xl mb-1">{achievement.icon}</div>
                    <p className="text-xs font-medium line-clamp-1">{achievement.title}</p>
                    {achievement.unlocked && (
                      <div className="absolute -top-1 -right-1 bg-primary text-primary-foreground rounded-full p-1">
                        <Trophy className="h-3 w-3" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Longest Streak: {stats.longestStreak} days 🏆</span>
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
