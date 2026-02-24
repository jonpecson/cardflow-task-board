import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const boards = [
  {
    id: "board-1",
    name: "Product Launch",
    description: "Q1 product launch planning and execution",
    color: "#6366f1",
    createdAt: new Date("2026-01-15T10:00:00.000Z"),
  },
  {
    id: "board-2",
    name: "Engineering Sprint",
    description: "Current sprint tasks and deliverables",
    color: "#8b5cf6",
    createdAt: new Date("2026-02-01T09:00:00.000Z"),
  },
  {
    id: "board-3",
    name: "Design System",
    description: "Component library and design tokens",
    color: "#ec4899",
    createdAt: new Date("2026-02-10T14:00:00.000Z"),
  },
];

const tasks = [
  {
    id: "task-1",
    boardId: "board-1",
    title: "Draft launch announcement",
    status: "done" as const,
    priority: "high" as const,
    createdAt: new Date("2026-01-16T10:00:00.000Z"),
  },
  {
    id: "task-2",
    boardId: "board-1",
    title: "Set up landing page",
    status: "in_progress" as const,
    priority: "high" as const,
    createdAt: new Date("2026-01-17T11:00:00.000Z"),
  },
  {
    id: "task-3",
    boardId: "board-1",
    title: "Prepare demo video",
    status: "todo" as const,
    priority: "medium" as const,
    createdAt: new Date("2026-01-18T12:00:00.000Z"),
  },
  {
    id: "task-4",
    boardId: "board-1",
    title: "Review pricing tiers",
    status: "todo" as const,
    priority: "low" as const,
    createdAt: new Date("2026-01-19T09:00:00.000Z"),
  },
  {
    id: "task-5",
    boardId: "board-2",
    title: "Fix authentication bug",
    status: "in_progress" as const,
    priority: "high" as const,
    createdAt: new Date("2026-02-02T10:00:00.000Z"),
  },
  {
    id: "task-6",
    boardId: "board-2",
    title: "Add unit tests for API",
    status: "todo" as const,
    priority: "medium" as const,
    createdAt: new Date("2026-02-03T11:00:00.000Z"),
  },
  {
    id: "task-7",
    boardId: "board-2",
    title: "Optimize database queries",
    status: "todo" as const,
    priority: "high" as const,
    createdAt: new Date("2026-02-04T12:00:00.000Z"),
  },
  {
    id: "task-8",
    boardId: "board-2",
    title: "Deploy staging environment",
    status: "done" as const,
    priority: "medium" as const,
    createdAt: new Date("2026-02-01T14:00:00.000Z"),
  },
  {
    id: "task-9",
    boardId: "board-3",
    title: "Create button variants",
    status: "done" as const,
    priority: "high" as const,
    createdAt: new Date("2026-02-11T10:00:00.000Z"),
  },
  {
    id: "task-10",
    boardId: "board-3",
    title: "Design modal component",
    status: "in_progress" as const,
    priority: "medium" as const,
    createdAt: new Date("2026-02-12T11:00:00.000Z"),
  },
  {
    id: "task-11",
    boardId: "board-3",
    title: "Document color tokens",
    status: "todo" as const,
    priority: "low" as const,
    createdAt: new Date("2026-02-13T12:00:00.000Z"),
  },
];

async function main() {
  console.log("Seeding database...\n");

  // Clear existing data (tasks first due to FK)
  const deletedTasks = await prisma.task.deleteMany();
  const deletedBoards = await prisma.board.deleteMany();
  console.log(`  Cleared ${deletedBoards.count} boards, ${deletedTasks.count} tasks`);

  // Insert boards
  for (const board of boards) {
    await prisma.board.create({ data: board });
  }
  console.log(`  Inserted ${boards.length} boards`);

  // Insert tasks
  for (const task of tasks) {
    await prisma.task.create({ data: task });
  }
  console.log(`  Inserted ${tasks.length} tasks`);

  // Summary
  console.log("\nSeed summary:");
  for (const board of boards) {
    const count = tasks.filter((t) => t.boardId === board.id).length;
    console.log(`  ${board.name}: ${count} tasks`);
  }

  console.log("\nDone!");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
