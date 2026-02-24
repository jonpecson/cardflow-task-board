"use client";

import React, {
  createContext,
  useContext,
  useReducer,
  ReactNode,
  useCallback,
} from "react";
import { Board, Task } from "./types";

// ─── State ───────────────────────────────────────────────────────────────────

interface AppState {
  boards: Board[];
  tasks: Task[];
}

const initialState: AppState = {
  boards: [],
  tasks: [],
};

// ─── Actions ─────────────────────────────────────────────────────────────────

type Action =
  | { type: "SET_BOARDS"; payload: Board[] }
  | { type: "SET_TASKS"; payload: Task[] }
  | { type: "ADD_BOARD"; payload: Board }
  | { type: "UPDATE_BOARD"; payload: { id: string; updates: Partial<Board> } }
  | { type: "DELETE_BOARD"; payload: string }
  | { type: "ADD_TASK"; payload: Task }
  | { type: "UPDATE_TASK"; payload: { id: string; updates: Partial<Task> } }
  | { type: "DELETE_TASK"; payload: string };

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "SET_BOARDS":
      return { ...state, boards: action.payload };

    case "SET_TASKS":
      return { ...state, tasks: action.payload };

    case "ADD_BOARD":
      return { ...state, boards: [...state.boards, action.payload] };

    case "UPDATE_BOARD":
      return {
        ...state,
        boards: state.boards.map((b) =>
          b.id === action.payload.id ? { ...b, ...action.payload.updates } : b
        ),
      };

    case "DELETE_BOARD":
      return {
        ...state,
        boards: state.boards.filter((b) => b.id !== action.payload),
        tasks: state.tasks.filter((t) => t.boardId !== action.payload),
      };

    case "ADD_TASK":
      return { ...state, tasks: [...state.tasks, action.payload] };

    case "UPDATE_TASK":
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id ? { ...t, ...action.payload.updates } : t
        ),
      };

    case "DELETE_TASK":
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.payload),
      };

    default:
      return state;
  }
}

// ─── Context ─────────────────────────────────────────────────────────────────

interface StoreContextValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  getBoardById: (id: string) => Board | undefined;
  getTasksByBoardId: (boardId: string) => Task[];
}

const StoreContext = createContext<StoreContextValue | null>(null);

// ─── Provider ────────────────────────────────────────────────────────────────

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const getBoardById = useCallback(
    (id: string) => state.boards.find((b) => b.id === id),
    [state.boards]
  );

  const getTasksByBoardId = useCallback(
    (boardId: string) => state.tasks.filter((t) => t.boardId === boardId),
    [state.tasks]
  );

  return (
    <StoreContext.Provider
      value={{ state, dispatch, getBoardById, getTasksByBoardId }}
    >
      {children}
    </StoreContext.Provider>
  );
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return ctx;
}
