"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCenter,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useStore } from "@/lib/store";
import { boardService } from "@/lib/services/boardService";
import { taskService } from "@/lib/services/taskService";
import {
  Board,
  Task,
  TaskStatus,
  TaskPriority,
  STATUS_COLUMNS,
  PRIORITY_ORDER,
  FilterSortState,
} from "@/lib/types";
import { TaskColumn } from "@/components/TaskColumn";
import { TaskCard } from "@/components/TaskCard";
import { FilterSortBar } from "@/components/FilterSortBar";
import { Button } from "@/components/ui/Button";
import { CreateTaskModal } from "@/components/modals/CreateTaskModal";
import { Logo } from "@/components/Logo";
import { usePolling } from "@/lib/hooks/usePolling";

export default function BoardDetailPage() {
  const params = useParams();
  const boardId = params.id as string;
  const { state, dispatch } = useStore();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [board, setBoard] = useState<Board | null>(null);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [filterSort, setFilterSort] = useState<FilterSortState>({
    statusFilter: "all",
    sortField: "createdAt",
    sortDirection: "desc",
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  );

  useEffect(() => {
    setLoading(true);
    setNotFound(false);

    Promise.all([
      boardService.fetchBoard(boardId),
      taskService.fetchTasks(boardId),
    ])
      .then(([boardData, tasks]) => {
        setBoard(boardData);
        dispatch({ type: "SET_TASKS", payload: tasks });
      })
      .catch((err) => {
        if (err.message === "Board not found") {
          setNotFound(true);
        } else {
          console.error(err);
        }
      })
      .finally(() => setLoading(false));
  }, [boardId, dispatch]);

  const activeTaskRef = useRef<Task | null>(null);
  activeTaskRef.current = activeTask;

  const pollTasks = useCallback(() => {
    if (activeTaskRef.current) return;
    taskService
      .fetchTasks(boardId)
      .then((tasks) => dispatch({ type: "SET_TASKS", payload: tasks }))
      .catch(() => {});
  }, [boardId, dispatch]);

  usePolling(pollTasks, 5000);

  const allTasks = state.tasks.filter((t) => t.boardId === boardId);

  const sortTasks = useCallback(
    (tasks: Task[]): Task[] => {
      return [...tasks].sort((a, b) => {
        if (filterSort.sortField === "priority") {
          const diff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
          return filterSort.sortDirection === "asc" ? diff : -diff;
        }
        const diff =
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        return filterSort.sortDirection === "asc" ? diff : -diff;
      });
    },
    [filterSort.sortField, filterSort.sortDirection]
  );

  const tasksByStatus = useMemo(() => {
    const result: Record<TaskStatus, Task[]> = {
      todo: [],
      in_progress: [],
      done: [],
    };

    for (const task of allTasks) {
      if (
        filterSort.statusFilter === "all" ||
        task.status === filterSort.statusFilter
      ) {
        result[task.status].push(task);
      }
    }

    for (const status of STATUS_COLUMNS) {
      result[status] = sortTasks(result[status]);
    }

    return result;
  }, [allTasks, filterSort.statusFilter, sortTasks]);

  async function handleCreateTask(
    title: string,
    status: TaskStatus,
    priority: TaskPriority,
    description?: string
  ) {
    try {
      const task = await taskService.createTask(
        boardId,
        title,
        status,
        priority,
        description
      );
      dispatch({ type: "ADD_TASK", payload: task });
    } catch (err) {
      console.error(err);
    }
  }

  async function handleUpdateTask(id: string, updates: Partial<Task>) {
    dispatch({ type: "UPDATE_TASK", payload: { id, updates } });
    try {
      await taskService.updateTask(id, updates);
    } catch (err) {
      console.error(err);
      // Re-fetch on failure to restore correct state
      const tasks = await taskService.fetchTasks(boardId);
      dispatch({ type: "SET_TASKS", payload: tasks });
    }
  }

  async function handleDeleteTask(id: string) {
    dispatch({ type: "DELETE_TASK", payload: id });
    try {
      await taskService.deleteTask(id);
    } catch (err) {
      console.error(err);
      const tasks = await taskService.fetchTasks(boardId);
      dispatch({ type: "SET_TASKS", payload: tasks });
    }
  }

  function handleFilterSortChange(updates: Partial<FilterSortState>) {
    setFilterSort((prev) => ({ ...prev, ...updates }));
  }

  function handleDragStart(event: DragStartEvent) {
    const task = event.active.data.current?.task as Task | undefined;
    setActiveTask(task ?? null);
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveTask(null);

    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as string;
    const newStatus = over.id as TaskStatus;
    const task = active.data.current?.task as Task | undefined;

    if (!task || task.status === newStatus) return;

    handleUpdateTask(taskId, { status: newStatus });
  }

  // Loading
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-white/20 border-t-indigo-400 rounded-full animate-spin" />
      </div>
    );
  }

  // Board not found
  if (notFound || !board) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass rounded-2xl p-8 text-center max-w-sm">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-white/5 flex items-center justify-center">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              className="text-white/30"
            >
              <path
                d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-white mb-2">
            Board not found
          </h2>
          <p className="text-sm text-white/40 mb-5">
            The board you&apos;re looking for doesn&apos;t exist or has been removed.
          </p>
          <Link href="/">
            <Button variant="primary">Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-surface border-b border-white/[0.06] sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <button className="text-white/40 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M12.5 15l-5-5 5-5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </Link>
            <div className="flex items-center gap-3">
              <div className="hidden sm:block">
                <Logo size="sm" />
              </div>
              <div className="hidden sm:block w-px h-5 bg-white/10" />
              <div>
                <h1 className="text-lg font-semibold text-white flex items-center gap-2">
                  {board.color && (
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: board.color }}
                    />
                  )}
                  {board.name}
                </h1>
                {board.description && (
                  <p className="text-xs text-white/40 hidden sm:block">
                    {board.description}
                  </p>
                )}
              </div>
            </div>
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
            <span className="hidden sm:inline">New Task</span>
          </Button>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Filter + Sort Bar */}
        <div className="mb-6">
          <FilterSortBar
            value={filterSort}
            onChange={handleFilterSortChange}
          />
        </div>

        {/* Task Columns */}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {STATUS_COLUMNS.map((status) => {
              const isHidden =
                filterSort.statusFilter !== "all" &&
                filterSort.statusFilter !== status;

              if (isHidden) return null;

              return (
                <TaskColumn
                  key={status}
                  status={status}
                  tasks={tasksByStatus[status]}
                  onUpdateTask={handleUpdateTask}
                  onDeleteTask={handleDeleteTask}
                />
              );
            })}
          </div>

          <DragOverlay dropAnimation={null}>
            {activeTask ? (
              <TaskCard
                task={activeTask}
                onUpdateTask={handleUpdateTask}
                onDeleteTask={handleDeleteTask}
                isDragOverlay
              />
            ) : null}
          </DragOverlay>
        </DndContext>

        {/* Task count */}
        <div className="mt-6 text-center">
          <span className="text-xs text-white/25">
            {allTasks.length} {allTasks.length === 1 ? "task" : "tasks"} total
          </span>
        </div>
      </main>

      {/* Create Task Modal */}
      <CreateTaskModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreateTask={handleCreateTask}
      />
    </div>
  );
}
