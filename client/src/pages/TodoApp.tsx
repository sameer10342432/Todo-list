import { useState, useEffect, useMemo } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { StatsCard } from "@/components/StatsCard";
import { SearchBar } from "@/components/SearchBar";
import { FilterBar } from "@/components/FilterBar";
import { TaskInput } from "@/components/TaskInput";
import { TaskItem, type Task } from "@/components/TaskItem";
import { EmptyState } from "@/components/EmptyState";
import { TaskEditDialog } from "@/components/TaskEditDialog";
import {
  CheckCircle2,
  ListTodo,
  TrendingUp,
  Calendar,
} from "lucide-react";

export default function TodoApp() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const stored = localStorage.getItem("tasks");
    return stored ? JSON.parse(stored) : [];
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const categories = useMemo(() => {
    const cats = tasks
      .map((t) => t.category)
      .filter((c): c is string => !!c);
    return Array.from(new Set(cats));
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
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
  }, [tasks, searchQuery, statusFilter, priorityFilter, categoryFilter]);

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
    const newTask: Task = {
      id: crypto.randomUUID(),
      title: taskData.title,
      description: taskData.description,
      completed: false,
      priority: taskData.priority as "high" | "medium" | "low",
      category: taskData.category,
      dueDate: taskData.dueDate,
      order: tasks.length,
    };

    setTasks([newTask, ...tasks]);
  };

  const handleToggleTask = (id: string) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const handleEditTask = (updatedTask: Task) => {
    setTasks(
      tasks.map((task) => (task.id === updatedTask.id ? updatedTask : task))
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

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
                onToggle={handleToggleTask}
                onEdit={setEditingTask}
                onDelete={handleDeleteTask}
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
