import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { PriorityBadge } from "./PriorityBadge";
import { CategoryBadge } from "./CategoryBadge";
import { PomodoroTimer } from "./PomodoroTimer";
import { SubtaskList } from "./SubtaskList";
import { Pencil, Trash2, Calendar, GripVertical } from "lucide-react";
import { format, isPast, isToday } from "date-fns";

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: "high" | "medium" | "low";
  category?: string;
  dueDate?: Date | null;
  order: number;
  timeSpent: number;
  estimatedTime?: number | null;
  pomodoroCount: number;
  parentTaskId?: string | null;
  subtaskOrder: number;
}

interface TaskItemProps {
  task: Task;
  subtasks?: Task[];
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onTimerUpdate: (id: string, timeSpent: number, pomodoroCount: number) => void;
  onAddSubtask?: (parentTaskId: string, title: string) => void;
  onToggleSubtask?: (id: string) => void;
  onDeleteSubtask?: (id: string) => void;
}

export function TaskItem({ 
  task, 
  subtasks = [],
  onToggle, 
  onEdit, 
  onDelete, 
  onTimerUpdate,
  onAddSubtask,
  onToggleSubtask,
  onDeleteSubtask
}: TaskItemProps) {
  const [showActions, setShowActions] = useState(false);

  const getDueDateColor = () => {
    if (!task.dueDate || task.completed) return "text-muted-foreground";
    if (isPast(task.dueDate) && !isToday(task.dueDate)) return "text-destructive";
    if (isToday(task.dueDate)) return "text-chart-4";
    return "text-muted-foreground";
  };

  return (
    <Card
      className="p-4 hover-elevate transition-colors group"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      data-testid={`task-item-${task.id}`}
      style={{
        borderLeft: `4px solid ${
          task.priority === "high"
            ? "hsl(var(--destructive))"
            : task.priority === "medium"
            ? "hsl(var(--chart-4))"
            : "hsl(var(--chart-2))"
        }`,
      }}
    >
      <div className="flex items-start gap-3">
        <button
          className="cursor-grab active:cursor-grabbing mt-1 opacity-0 group-hover:opacity-100 transition-opacity"
          data-testid={`button-drag-${task.id}`}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </button>

        <Checkbox
          checked={task.completed}
          onCheckedChange={() => onToggle(task.id)}
          className="mt-1"
          data-testid={`checkbox-task-${task.id}`}
        />

        <div className="flex-1 min-w-0">
          <h3
            className={`text-base font-medium ${
              task.completed ? "line-through text-muted-foreground" : ""
            }`}
            data-testid={`text-task-title-${task.id}`}
          >
            {task.title}
          </h3>
          
          {task.description && (
            <p className="text-sm text-muted-foreground mt-1">
              {task.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 mt-2">
            <PriorityBadge priority={task.priority} />
            
            {task.category && <CategoryBadge category={task.category} />}
            
            {task.dueDate && (
              <div
                className={`flex items-center gap-1 text-xs ${getDueDateColor()}`}
                data-testid={`text-due-date-${task.id}`}
              >
                <Calendar className="h-3 w-3" />
                {format(task.dueDate, "MMM dd, yyyy")}
              </div>
            )}
          </div>

          {onAddSubtask && onToggleSubtask && onDeleteSubtask && (
            <SubtaskList
              parentTaskId={task.id}
              subtasks={subtasks}
              onAddSubtask={onAddSubtask}
              onToggleSubtask={onToggleSubtask}
              onDeleteSubtask={onDeleteSubtask}
            />
          )}
        </div>

        <div
          className={`flex gap-1 transition-opacity ${
            showActions ? "opacity-100" : "opacity-0 md:opacity-0"
          } md:group-hover:opacity-100`}
        >
          <PomodoroTimer
            taskId={task.id}
            initialTimeSpent={task.timeSpent}
            pomodoroCount={task.pomodoroCount}
            onTimeUpdate={(timeSpent, pomodoroCount) => 
              onTimerUpdate(task.id, timeSpent, pomodoroCount)
            }
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(task)}
            data-testid={`button-edit-${task.id}`}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(task.id)}
            data-testid={`button-delete-${task.id}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
