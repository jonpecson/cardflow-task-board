"use client";

import { useState, useEffect, useCallback } from "react";
import { useStore } from "@/lib/store";
import { boardService } from "@/lib/services/boardService";
import { usePolling } from "@/lib/hooks/usePolling";
import { BoardCard } from "@/components/BoardCard";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/Button";
import { CreateBoardModal } from "@/components/modals/CreateBoardModal";
import { Logo } from "@/components/Logo";

export default function DashboardPage() {
  const { state, dispatch } = useStore();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    boardService
      .fetchBoards()
      .then((boards) => dispatch({ type: "SET_BOARDS", payload: boards }))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [dispatch]);

  const pollBoards = useCallback(() => {
    boardService
      .fetchBoards()
      .then((boards) => dispatch({ type: "SET_BOARDS", payload: boards }))
      .catch(() => {});
  }, [dispatch]);

  usePolling(pollBoards, 5000);

  const boards = state.boards;
  const totalTasks = boards.reduce(
    (sum, b) => sum + (b._count?.tasks ?? 0),
    0
  );

  async function handleCreateBoard(name: string, description?: string) {
    try {
      const board = await boardService.createBoard(name, description);
      dispatch({ type: "ADD_BOARD", payload: board });
    } catch (err) {
      console.error(err);
    }
  }

  async function handleDeleteBoard(id: string) {
    dispatch({ type: "DELETE_BOARD", payload: id });
    try {
      await boardService.deleteBoard(id);
    } catch (err) {
      console.error(err);
      const boards = await boardService.fetchBoards();
      dispatch({ type: "SET_BOARDS", payload: boards });
    }
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-surface border-b border-white/[0.06] sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo />
          </div>
          <Button variant="primary" onClick={() => setIsCreateOpen(true)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M8 3v10M3 8h10"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            New Board
          </Button>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Stats row */}
        <div className="flex items-center gap-6 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Task Boards</h1>
            <p className="text-sm text-white/40 mt-1">
              {boards.length} {boards.length === 1 ? "board" : "boards"} &middot;{" "}
              {totalTasks} {totalTasks === 1 ? "task" : "tasks"}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-6 h-6 border-2 border-white/20 border-t-indigo-400 rounded-full animate-spin" />
          </div>
        ) : boards.length === 0 ? (
          <EmptyState
            title="No boards yet"
            description="Create your first board to start organizing tasks."
            action={
              <Button variant="primary" onClick={() => setIsCreateOpen(true)}>
                Create Board
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {boards.map((board) => (
              <BoardCard key={board.id} board={board} onDelete={handleDeleteBoard} />
            ))}
          </div>
        )}
      </main>

      {/* Create Board Modal */}
      <CreateBoardModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreateBoard={handleCreateBoard}
      />
    </div>
  );
}
