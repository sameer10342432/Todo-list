import type { Task } from "@/components/TaskItem";

export interface CreateTaskData {
  title: string;
  description?: string;
  priority: string;
  category?: string;
  dueDate?: Date | null;
  completed?: boolean;
  order?: number;
  timeSpent?: number;
  estimatedTime?: number;
  pomodoroCount?: number;
  parentTaskId?: string;
  subtaskOrder?: number;
}

export interface UpdateTaskData extends Partial<CreateTaskData> {
  completed?: boolean;
}

export async function fetchTasks(): Promise<Task[]> {
  const response = await fetch("/api/tasks");
  if (!response.ok) throw new Error("Failed to fetch tasks");
  const tasks = await response.json();
  return tasks.map((task: any) => ({
    ...task,
    dueDate: task.dueDate ? new Date(task.dueDate) : null,
  }));
}

export async function createTask(data: CreateTaskData): Promise<Task> {
  const response = await fetch("/api/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...data,
      dueDate: data.dueDate?.toISOString() || null,
    }),
  });
  if (!response.ok) throw new Error("Failed to create task");
  const task = await response.json();
  return {
    ...task,
    dueDate: task.dueDate ? new Date(task.dueDate) : null,
  };
}

export async function updateTask(
  id: string,
  data: UpdateTaskData
): Promise<Task> {
  const response = await fetch(`/api/tasks/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...data,
      dueDate: data.dueDate === undefined ? undefined : data.dueDate?.toISOString() || null,
    }),
  });
  if (!response.ok) throw new Error("Failed to update task");
  const task = await response.json();
  return {
    ...task,
    dueDate: task.dueDate ? new Date(task.dueDate) : null,
  };
}

export async function deleteTask(id: string): Promise<void> {
  const response = await fetch(`/api/tasks/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Failed to delete task");
}
