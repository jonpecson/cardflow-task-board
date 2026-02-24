import { Board } from "../types";

export const boardService = {
  async fetchBoards(): Promise<Board[]> {
    const res = await fetch("/api/boards");
    if (!res.ok) throw new Error("Failed to fetch boards");
    return res.json();
  },

  async fetchBoard(id: string): Promise<Board & { tasks: unknown[] }> {
    const res = await fetch(`/api/boards/${id}`);
    if (!res.ok) {
      if (res.status === 404) throw new Error("Board not found");
      throw new Error("Failed to fetch board");
    }
    return res.json();
  },

  async createBoard(
    name: string,
    description?: string,
    color?: string
  ): Promise<Board> {
    const res = await fetch("/api/boards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, color }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Failed to create board");
    }
    return res.json();
  },

  async updateBoard(
    id: string,
    updates: { name?: string; description?: string; color?: string }
  ): Promise<Board> {
    const res = await fetch(`/api/boards/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Failed to update board");
    }
    return res.json();
  },

  async deleteBoard(id: string): Promise<void> {
    const res = await fetch(`/api/boards/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete board");
  },
};
