"use client";

import Link from "next/link";
import { Board } from "@/lib/types";

interface BoardCardProps {
  board: Board;
}

export function BoardCard({ board }: BoardCardProps) {
  const taskCount = board._count?.tasks ?? 0;

  return (
    <Link href={`/board/${board.id}`}>
      <div className="glass glass-hover rounded-2xl p-5 cursor-pointer group">
        {/* Color accent bar */}
        <div
          className="h-1 w-12 rounded-full mb-4 transition-all duration-300 group-hover:w-20"
          style={{ backgroundColor: board.color || "#6366f1" }}
        />

        <h3 className="text-base font-semibold text-white mb-1.5 group-hover:text-indigo-200 transition-colors">
          {board.name}
        </h3>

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
