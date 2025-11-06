import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ThemeToggle } from "@/components/ThemeToggle";
import { StatsCard } from "@/components/StatsCard";
import { SearchBar } from "@/components/SearchBar";
import { FilterBar } from "@/components/FilterBar";
import { TaskInput } from "@/components/TaskInput";
import { TaskItem, type Task } from "@/components/TaskItem";
import { EmptyState } from "@/components/EmptyState";
import { TaskEditDialog } from "@/components/TaskEditDialog";
import { GamificationPanel } from "@/components/GamificationPanel";
import { useToast } from "@/hooks/use-toast";
import { useGamification } from "@/hooks/use-gamification";
import { queryClient } from "@/lib/queryClient";
import { fetchTasks, createTask, updateTask, deleteTask } from "@/lib/api";
import { ACHIEVEMENTS } from "@shared/gamification";
import {
  CheckCircle2,
  ListTodo,
  TrendingUp,
  Calendar,
  Trophy,
} from "lucide-react";

export default function TodoApp() {
  const { toast } = useToast();
  const { stats: gamificationStats, onTaskCompleted, newAchievements, clearNewAchievements } = useGamification();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Show achievement notifications
  useEffect(() => {
    if (newAchievements.length > 0) {
      newAchievements.forEach((achId) => {
        const achievement = ACHIEVEMENTS.find(a => a.id === achId);
        if (achievement) {
          toast({
            title: `🏆 Achievement Unlocked!`,
            description: `${achievement.icon} ${achievement.title} - ${achievement.description}`,
            duration: 5000,
          });
        }
      });
      clearNewAchievements();
    }
  }, [newAchievements, clearNewAchievements, toast]);

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["/api/tasks"],
    queryFn: fetchTasks,
  });

  const createTaskMutation = useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Task created",
        description: "Your task has been added successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateTask(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Task deleted",
        description: "Your task has been removed.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const categories = useMemo(() => {
    const cats = tasks
      .map((t) => t.category)
      .filter((c): c is string => !!c);
    return Array.from(new Set(cats));
  }, [tasks]);

  const parentTasks = useMemo(() => {
    return tasks.filter((task) => !task.parentTaskId);
  }, [tasks]);

  const getSubtasks = (parentId: string) => {
    return tasks
      .filter((task) => task.parentTaskId === parentId)
      .sort((a, b) => a.subtaskOrder - b.subtaskOrder);
  };

  const filteredTasks = useMemo(() => {
    return parentTasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && !task.completed) ||
        (statusFilter === "completed" && task.completed);
      
      const matchesPriority =
        priorityFilter === "all" || task.priority === priorityFilter;
      
      const matchesCategory =
        categoryFilter === "all" || task.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
    });
  }, [parentTasks, searchQuery, statusFilter, priorityFilter, categoryFilter]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const active = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, completed, active, completionRate };
  }, [tasks]);

  const handleAddTask = (taskData: {
    title: string;
    description: string;
    priority: string;
    category: string;
    dueDate: Date | null;
  }) => {
    createTaskMutation.mutate({
      title: taskData.title,
      description: taskData.description,
      priority: taskData.priority,
      category: taskData.category,
      dueDate: taskData.dueDate,
      completed: false,
      order: tasks.length,
    });
  };

  const handleToggleTask = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      const wasCompleted = task.completed;
      const nowCompleted = !task.completed;
      
      updateTaskMutation.mutate({
        id,
        data: { completed: nowCompleted },
      });

      // Award points when task is completed (not when uncompleted)
      if (!wasCompleted && nowCompleted && !task.parentTaskId) {
        const totalPomodoros = tasks.reduce((sum, t) => sum + (t.pomodoroCount || 0), 0);
        onTaskCompleted(task.priority, totalPomodoros);
      }
    }
  };

  const handleEditTask = (updatedTask: Task) => {
    updateTaskMutation.mutate({
      id: updatedTask.id,
      data: {
        title: updatedTask.title,
        description: updatedTask.description,
        priority: updatedTask.priority,
        category: updatedTask.category,
        dueDate: updatedTask.dueDate,
      },
    });
  };

  const handleDeleteTask = (id: string) => {
    deleteTaskMutation.mutate(id);
  };

  const handleTimerUpdate = (id: string, timeSpent: number, pomodoroCount: number) => {
    updateTaskMutation.mutate({
      id,
      data: { timeSpent, pomodoroCount },
    });
  };

  const handleAddSubtask = (parentTaskId: string, title: string) => {
    const existingSubtasks = getSubtasks(parentTaskId);
    createTaskMutation.mutate({
      title,
      completed: false,
      priority: "medium",
      parentTaskId,
      subtaskOrder: existingSubtasks.length,
      order: tasks.length,
    });
  };

  const handleToggleSubtask = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      updateTaskMutation.mutate({
        id,
        data: { completed: !task.completed },
      });
    }
  };

  const handleDeleteSubtask = (id: string) => {
    deleteTaskMutation.mutate(id);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-primary-foreground" />
                </div>
                <h1 className="text-xl font-bold">TaskFlow</h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <SearchBar value={searchQuery} onChange={setSearchQuery} />
              <GamificationPanel stats={gamificationStats} />
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-5xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatsCard
            title="Total Tasks"
            value={stats.total}
            icon={ListTodo}
            color="text-primary"
          />
          <StatsCard
            title="Active"
            value={stats.active}
            icon={Calendar}
            color="text-chart-4"
          />
          <StatsCard
            title="Completed"
            value={stats.completed}
            icon={CheckCircle2}
            color="text-chart-2"
          />
          <StatsCard
            title="Progress"
            value={`${stats.completionRate}%`}
            icon={TrendingUp}
            color="text-chart-1"
          />
        </div>

        <div className="mb-6">
          <TaskInput onAddTask={handleAddTask} categories={categories} />
        </div>

        <div className="mb-4">
          <FilterBar
            statusFilter={statusFilter}
            priorityFilter={priorityFilter}
            categoryFilter={categoryFilter}
            onStatusChange={setStatusFilter}
            onPriorityChange={setPriorityFilter}
            onCategoryChange={setCategoryFilter}
            categories={categories}
          />
        </div>

        <div className="space-y-3" data-testid="task-list">
          {filteredTasks.length === 0 ? (
            <EmptyState
              message={
                searchQuery || statusFilter !== "all" || priorityFilter !== "all" || categoryFilter !== "all"
                  ? "No tasks found"
                  : "No tasks yet"
              }
              description={
                searchQuery || statusFilter !== "all" || priorityFilter !== "all" || categoryFilter !== "all"
                  ? "Try adjusting your filters or search query"
                  : "Add your first task to get started!"
              }
            />
          ) : (
            filteredTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                subtasks={getSubtasks(task.id)}
                onToggle={handleToggleTask}
                onEdit={setEditingTask}
                onDelete={handleDeleteTask}
                onTimerUpdate={handleTimerUpdate}
                onAddSubtask={handleAddSubtask}
                onToggleSubtask={handleToggleSubtask}
                onDeleteSubtask={handleDeleteSubtask}
              />
            ))
          )}
        </div>
      </main>

      <TaskEditDialog
        task={editingTask}
        open={!!editingTask}
        onOpenChange={(open) => !open && setEditingTask(null)}
        onSave={handleEditTask}
        categories={categories}
      />
    </div>
  );
}
