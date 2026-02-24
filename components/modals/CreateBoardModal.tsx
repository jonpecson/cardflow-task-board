"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface CreateBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateBoard: (name: string, description?: string) => void;
}

const BOARD_COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981", "#3b82f6"];

export function CreateBoardModal({
  isOpen,
  onClose,
  onCreateBoard,
}: CreateBoardModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [nameError, setNameError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();

    if (!trimmedName) {
      setNameError("Board name is required");
      return;
    }

    onCreateBoard(
      trimmedName,
      description.trim() || undefined
    );
    setName("");
    setDescription("");
    setNameError("");
    onClose();
  }

  function handleClose() {
    setName("");
    setDescription("");
    setNameError("");
    onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create Board">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-white/50 mb-1.5">
            Board Name *
          </label>
          <Input
            placeholder="Enter board name..."
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (nameError) setNameError("");
            }}
            error={nameError}
            autoFocus
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-white/50 mb-1.5">
            Description
          </label>
          <Input
            placeholder="Optional description..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Create Board
          </Button>
        </div>
      </form>
    </Modal>
  );
}
