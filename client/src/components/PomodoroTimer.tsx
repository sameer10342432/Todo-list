import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Play, Pause, RotateCcw, Timer } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";

interface PomodoroTimerProps {
  taskId: string;
  initialTimeSpent?: number;
  pomodoroCount?: number;
  onTimeUpdate: (timeSpent: number, pomodoroCount: number) => void;
}

const POMODORO_DURATION = 25 * 60; // 25 minutes in seconds
const SHORT_BREAK = 5 * 60; // 5 minutes in seconds

export function PomodoroTimer({ 
  taskId, 
  initialTimeSpent = 0,
  pomodoroCount = 0,
  onTimeUpdate 
}: PomodoroTimerProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(POMODORO_DURATION);
  const [totalTimeSpent, setTotalTimeSpent] = useState(initialTimeSpent);
  const [completedPomodoros, setCompletedPomodoros] = useState(pomodoroCount);
  const [isBreak, setIsBreak] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const saveIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastUpdateRef = useRef<number>(Date.now());
  const timeSpentRef = useRef(initialTimeSpent);
  const pomodoroCountRef = useRef(pomodoroCount);

  // Update refs when state changes
  useEffect(() => {
    timeSpentRef.current = totalTimeSpent;
    pomodoroCountRef.current = completedPomodoros;
  }, [totalTimeSpent, completedPomodoros]);

  // Timer tick effect
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          const newTime = prev - 1;
          if (newTime <= 0) {
            handleTimerComplete();
            return isBreak ? POMODORO_DURATION : SHORT_BREAK;
          }
          return newTime;
        });

        if (!isBreak) {
          setTotalTimeSpent((prev) => prev + 1);
        }
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, isBreak]);

  // Auto-save effect (separate from tick effect)
  useEffect(() => {
    if (isRunning && !isBreak) {
      saveIntervalRef.current = setInterval(() => {
        onTimeUpdate(timeSpentRef.current, pomodoroCountRef.current);
      }, 30000); // Save every 30 seconds
    } else {
      if (saveIntervalRef.current) {
        clearInterval(saveIntervalRef.current);
      }
    }

    return () => {
      if (saveIntervalRef.current) {
        clearInterval(saveIntervalRef.current);
      }
    };
  }, [isRunning, isBreak, onTimeUpdate]);

  // Save progress on component unmount
  useEffect(() => {
    const handleBeforeUnload = () => {
      // Save on page unload/refresh
      if (timeSpentRef.current > initialTimeSpent) {
        onTimeUpdate(timeSpentRef.current, pomodoroCountRef.current);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      // Also save on unmount if there's any time spent
      if (timeSpentRef.current > initialTimeSpent) {
        onTimeUpdate(timeSpentRef.current, pomodoroCountRef.current);
      }
    };
  }, [initialTimeSpent, onTimeUpdate]);

  const handleTimerComplete = () => {
    if (!isBreak) {
      const newCount = completedPomodoros + 1;
      setCompletedPomodoros(newCount);
      onTimeUpdate(totalTimeSpent, newCount);
      
      // Notification
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("Pomodoro Complete!", {
          body: "Great work! Time for a break.",
          icon: "/favicon.png"
        });
      }
    }
    setIsBreak(!isBreak);
    setIsRunning(false);
  };

  const handleStart = () => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
    lastUpdateRef.current = Date.now();
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
    // Save progress when paused
    onTimeUpdate(totalTimeSpent, completedPomodoros);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(POMODORO_DURATION);
    setIsBreak(false);
    // Save progress when reset
    onTimeUpdate(totalTimeSpent, completedPomodoros);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatTotalTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const progress = isBreak 
    ? ((SHORT_BREAK - timeLeft) / SHORT_BREAK) * 100
    : ((POMODORO_DURATION - timeLeft) / POMODORO_DURATION) * 100;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="gap-2"
          data-testid={`button-timer-${taskId}`}
        >
          <Timer className="h-4 w-4" />
          {totalTimeSpent > 0 && (
            <span className="text-xs">{formatTotalTime(totalTimeSpent)}</span>
          )}
          {completedPomodoros > 0 && (
            <Badge variant="secondary" className="h-5 px-1.5 text-xs">
              {completedPomodoros}🍅
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold">
                {isBreak ? "Break Time" : "Focus Time"}
              </h4>
              <Badge variant={isBreak ? "secondary" : "default"}>
                {completedPomodoros} 🍅
              </Badge>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold tabular-nums">
                {formatTime(timeLeft)}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Total: {formatTotalTime(totalTimeSpent)}
              </div>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          <div className="flex gap-2">
            {!isRunning ? (
              <Button
                onClick={handleStart}
                className="flex-1 gap-2"
                data-testid="button-start-timer"
              >
                <Play className="h-4 w-4" />
                Start
              </Button>
            ) : (
              <Button
                onClick={handlePause}
                variant="secondary"
                className="flex-1 gap-2"
                data-testid="button-pause-timer"
              >
                <Pause className="h-4 w-4" />
                Pause
              </Button>
            )}
            <Button
              onClick={handleReset}
              variant="outline"
              size="icon"
              data-testid="button-reset-timer"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>

          <div className="text-xs text-muted-foreground text-center">
            <p>Work: 25 min • Break: 5 min</p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
