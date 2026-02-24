"use client";

import { useDroppable } from "@dnd-kit/core";
import { Task, TaskStatus, STATUS_LABELS } from "@/lib/types";
import { TaskCard } from "./TaskCard";

interface TaskColumnProps {
  status: TaskStatus;
  tasks: Task[];
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
}

const statusColors: Record<TaskStatus, string> = {
  todo: "bg-blue-400",
  in_progress: "bg-amber-400",
  done: "bg-emerald-400",
};

export function TaskColumn({
  status,
  tasks,
  onUpdateTask,
  onDeleteTask,
}: TaskColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  return (
    <div
      ref={setNodeRef}
      className={`glass-surface rounded-2xl p-4 flex flex-col min-h-[200px] transition-all duration-200 ${
        isOver ? "border-indigo-400/30 bg-white/[0.09]" : ""
      }`}
    >
      {/* Column header */}
      <div className="flex items-center gap-2.5 mb-4 sticky top-0 z-10">
        <div className={`w-2 h-2 rounded-full ${statusColors[status]}`} />
        <h3 className="text-sm font-semibold text-white/80">
          {STATUS_LABELS[status]}
        </h3>
        <span className="text-xs text-white/30 bg-white/5 px-2 py-0.5 rounded-full">
          {tasks.length}
        </span>
      </div>

      {/* Task list */}
      <div className="flex flex-col gap-2.5 flex-1">
        {tasks.length === 0 ? (
          <div className="flex-1 flex items-center justify-center py-8">
            <p className="text-xs text-white/25">No tasks</p>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onUpdateTask={onUpdateTask}
              onDeleteTask={onDeleteTask}
            />
          ))
        )}
      </div>
    </div>
  );
}
