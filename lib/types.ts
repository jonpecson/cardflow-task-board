export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high";

export interface Board {
  id: string;
  name: string;
  description?: string;
  color?: string;
  createdAt: string;
  _count?: { tasks: number };
}

export interface Task {
  id: string;
  boardId: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  createdAt: string;
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export const PRIORITY_ORDER: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export const STATUS_COLUMNS: TaskStatus[] = ["todo", "in_progress", "done"];

export type SortField = "createdAt" | "priority";
export type SortDirection = "asc" | "desc";

export interface FilterSortState {
  statusFilter: TaskStatus | "all";
  sortField: SortField;
  sortDirection: SortDirection;
}
