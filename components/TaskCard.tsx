"use client";

import React, { useState, useRef, useEffect } from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Task, TaskStatus, STATUS_LABELS, PRIORITY_LABELS } from "@/lib/types";
import { Select } from "@/components/ui/Select";

interface TaskCardProps {
  task: Task;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
  isDragOverlay?: boolean;
}

const priorityColors: Record<string, string> = {
  high: "text-red-400 bg-red-400/10 border-red-400/20",
  medium: "text-amber-400 bg-amber-400/10 border-amber-400/20",
  low: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
};

export function TaskCard({ task, onUpdateTask, onDeleteTask, isDragOverlay }: TaskCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(task.title);
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: task.id,
    data: { task },
    disabled: isEditing,
  });

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  function saveTitle() {
    const trimmed = editValue.trim();
    if (trimmed && trimmed !== task.title) {
      onUpdateTask(task.id, { title: trimmed });
    } else {
      setEditValue(task.title);
    }
    setIsEditing(false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      saveTitle();
    } else if (e.key === "Escape") {
      setEditValue(task.title);
      setIsEditing(false);
    }
  }

  function handleDelete() {
    if (window.confirm(`Delete task "${task.title}"?`)) {
      onDeleteTask(task.id);
    }
  }

  function handleStatusChange(e: React.ChangeEvent<HTMLSelectElement>) {
    onUpdateTask(task.id, { status: e.target.value as TaskStatus });
  }

  const statusOptions = Object.entries(STATUS_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`glass rounded-xl p-3.5 group ${
        isDragOverlay
          ? "glass-dragging"
          : isDragging
          ? "opacity-30"
          : "glass-hover cursor-grab active:cursor-grabbing"
      }`}
    >
      {/* Title - click to edit */}
      {isEditing ? (
        <input
          ref={inputRef}
          type="text"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={saveTitle}
          onKeyDown={handleKeyDown}
          className="glass-input w-full px-2 py-1 text-sm rounded-md mb-2"
        />
      ) : (
        <div
          className="text-sm font-medium text-white/90 mb-2 cursor-text hover:text-white transition-colors"
          onClick={() => setIsEditing(true)}
          title="Click to edit"
        >
          {task.title}
        </div>
      )}

      {/* Bottom row: priority badge + status + delete */}
      <div className="flex items-center gap-2 flex-wrap">
        <span
          className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${
            priorityColors[task.priority]
          }`}
        >
          {PRIORITY_LABELS[task.priority]}
        </span>

        <div className="flex-1 min-w-0">
          <Select
            value={task.status}
            onChange={handleStatusChange}
            options={statusOptions}
            className="!py-1 !px-2 !text-[11px] w-full"
          />
        </div>

        <button
          onClick={handleDelete}
          className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-red-400 transition-all duration-200 p-1"
          title="Delete task"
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
    </div>
  );
}
