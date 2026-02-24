import { Task, TaskStatus, TaskPriority } from "../types";

export const taskService = {
  async fetchTasks(boardId: string): Promise<Task[]> {
    const res = await fetch(`/api/tasks?boardId=${boardId}`);
    if (!res.ok) throw new Error("Failed to fetch tasks");
    return res.json();
  },

  async createTask(
    boardId: string,
    title: string,
    status: TaskStatus = "todo",
    priority: TaskPriority = "medium",
    description?: string
  ): Promise<Task> {
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ boardId, title, status, priority, description }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Failed to create task");
    }
    return res.json();
  },

  async updateTask(id: string, updates: Partial<Task>): Promise<Task> {
    const res = await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Failed to update task");
    }
    return res.json();
  },

  async deleteTask(id: string): Promise<void> {
    const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete task");
  },
};
