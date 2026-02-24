import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface RouteParams {
  params: { id: string };
}

// GET /api/boards/[id] — get board with its tasks
export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const board = await prisma.board.findUnique({
      where: { id: params.id },
      include: {
        tasks: { orderBy: { createdAt: "desc" } },
        _count: { select: { tasks: true } },
      },
    });

    if (!board) {
      return NextResponse.json(
        { error: "Board not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(board);
  } catch (error) {
    console.error("GET /api/boards/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch board" },
      { status: 500 }
    );
  }
}

// PATCH /api/boards/[id] — update board
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const body = await request.json();
    const { name, description, color } = body;

    if (name !== undefined && typeof name === "string" && !name.trim()) {
      return NextResponse.json(
        { error: "Board name cannot be empty" },
        { status: 400 }
      );
    }

    const existing = await prisma.board.findUnique({
      where: { id: params.id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Board not found" },
        { status: 404 }
      );
    }

    const data: Record<string, unknown> = {};
    if (name !== undefined) data.name = name.trim();
    if (description !== undefined) data.description = description || null;
    if (color !== undefined) data.color = color || null;

    const board = await prisma.board.update({
      where: { id: params.id },
      data,
      include: { _count: { select: { tasks: true } } },
    });

    return NextResponse.json(board);
  } catch (error) {
    console.error("PATCH /api/boards/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update board" },
      { status: 500 }
    );
  }
}

// DELETE /api/boards/[id] — delete board (cascades tasks)
export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const board = await prisma.board.findUnique({
      where: { id: params.id },
    });

    if (!board) {
      return NextResponse.json(
        { error: "Board not found" },
        { status: 404 }
      );
    }

    await prisma.board.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Board deleted" }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/boards/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete board" },
      { status: 500 }
    );
  }
}
