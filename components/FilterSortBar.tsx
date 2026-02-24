"use client";

import { FilterSortState, TaskStatus, SortField, SortDirection } from "@/lib/types";
import { Select } from "@/components/ui/Select";

interface FilterSortBarProps {
  value: FilterSortState;
  onChange: (updates: Partial<FilterSortState>) => void;
}

const statusFilterOptions = [
  { value: "all", label: "All Statuses" },
  { value: "todo", label: "To Do" },
  { value: "in_progress", label: "In Progress" },
  { value: "done", label: "Done" },
];

const sortFieldOptions = [
  { value: "createdAt", label: "Date Created" },
  { value: "priority", label: "Priority" },
];

const sortDirectionOptions = [
  { value: "desc", label: "Newest First" },
  { value: "asc", label: "Oldest First" },
];

const sortDirectionPriorityOptions = [
  { value: "asc", label: "High → Low" },
  { value: "desc", label: "Low → High" },
];

export function FilterSortBar({ value, onChange }: FilterSortBarProps) {
  const directionOptions =
    value.sortField === "priority"
      ? sortDirectionPriorityOptions
      : sortDirectionOptions;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2">
        <span className="text-xs text-white/40 font-medium uppercase tracking-wider">
          Filter
        </span>
        <Select
          value={value.statusFilter}
          onChange={(e) =>
            onChange({ statusFilter: e.target.value as TaskStatus | "all" })
          }
          options={statusFilterOptions}
        />
      </div>

      <div className="w-px h-5 bg-white/10 hidden sm:block" />

      <div className="flex items-center gap-2">
        <span className="text-xs text-white/40 font-medium uppercase tracking-wider">
          Sort
        </span>
        <Select
          value={value.sortField}
          onChange={(e) => onChange({ sortField: e.target.value as SortField })}
          options={sortFieldOptions}
        />
        <Select
          value={value.sortDirection}
          onChange={(e) =>
            onChange({ sortDirection: e.target.value as SortDirection })
          }
          options={directionOptions}
        />
      </div>
    </div>
  );
}
