"use client";

import Link from "next/link";
import { Board } from "@/lib/types";

interface BoardCardProps {
  board: Board;
  onDelete: (id: string) => void;
}

export function BoardCard({ board, onDelete }: BoardCardProps) {
  const taskCount = board._count?.tasks ?? 0;

  function handleDelete(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm(`Delete board "${board.name}" and all its tasks?`)) {
      onDelete(board.id);
    }
  }

  return (
    <Link href={`/board/${board.id}`}>
      <div className="glass glass-hover rounded-2xl p-5 cursor-pointer group">
        {/* Color accent bar */}
        <div
          className="h-1 w-12 rounded-full mb-4 transition-all duration-300 group-hover:w-20"
          style={{ backgroundColor: board.color || "#6366f1" }}
        />

        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold text-white mb-1.5 group-hover:text-indigo-200 transition-colors">
            {board.name}
          </h3>
          <button
            onClick={handleDelete}
            className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-red-400 transition-all duration-200 p-1 shrink-0"
            title="Delete board"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="M11 3.5l-.584 7.59a1 1 0 01-.998.91H4.582a1 1 0 01-.998-.91L3 3.5M5.5 6v3.5M8.5 6v3.5M9.5 3.5v-1a1 1 0 00-1-1h-3a1 1 0 00-1 1v1M2.5 3.5h9"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        {board.description && (
          <p className="text-sm text-white/50 mb-3 line-clamp-2">
            {board.description}
          </p>
        )}

        <div className="flex items-center justify-between">
          <span className="text-xs text-white/40">
            {taskCount} {taskCount === 1 ? "task" : "tasks"}
          </span>
          <span className="text-xs text-white/30">
            {new Date(board.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>
    </Link>
  );
}
