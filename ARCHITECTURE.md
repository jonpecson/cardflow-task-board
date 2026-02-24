# Architecture Decisions

## Technology Choices

### Next.js 14 with App Router
I chose the **App Router** over Pages Router because:
- It's the recommended approach for new Next.js projects as of v13+
- Co-located API routes (`app/api/`) keep backend logic close to the pages that use them
- Server Components support (though this app primarily uses client components for interactivity)
- Built-in layouts and loading states via file conventions

### PostgreSQL with Prisma ORM
- **PostgreSQL** was chosen for its reliability and native enum support, which maps cleanly to `TaskStatus` and `Priority` types. Deployed on AWS RDS for a production-like setup that persists across restarts.
- **Prisma** provides type-safe database access, auto-generated TypeScript types from the schema, and declarative migrations. The `onDelete: Cascade` relation ensures referential integrity when deleting boards.

### Tailwind CSS
- Utility-first approach enables rapid iteration without context-switching to separate stylesheets
- Easy to build a custom design system (glassmorphism utilities) using `@layer components`
- Responsive design with breakpoint prefixes (`sm:`, `md:`, `lg:`)

### @dnd-kit/core for Drag-and-Drop
- Modern React 18 / StrictMode compatible (unlike react-beautiful-dnd which is deprecated)
- Hooks-based API (`useDraggable`, `useDroppable`) fits naturally into the component tree
- Built-in pointer and touch sensor configuration prevents click interference (8px distance threshold)
- ~12kb gzip — lightweight for what it provides

## Data Model Design

### Two-Table Relationship
```
Board (1) ──── (N) Task
```

- **Board** is a container with metadata (name, description, color). The `_count.tasks` virtual field is included in list queries so the dashboard can show task counts without fetching all tasks.
- **Task** belongs to exactly one board via `boardId` foreign key. Status is constrained to an enum (`todo`, `in_progress`, `done`) at the database level, preventing invalid state.

### Cascade Delete
When a board is deleted, all its tasks are automatically deleted (`onDelete: Cascade` in Prisma schema). This was chosen over preventing deletion because:
- Orphaned tasks with no parent board would be inaccessible
- The UI shows a confirmation dialog before deletion, giving the user a chance to cancel
- It matches user expectation — deleting a project removes its contents

### ID Generation
Using Prisma's `cuid()` for IDs instead of auto-increment integers. CUIDs are URL-safe, globally unique, and don't expose record counts.

## API Design

### RESTful Endpoints

| Resource | Endpoints | Notes |
|----------|-----------|-------|
| Boards | `GET /api/boards` | Returns all boards with `_count.tasks` |
| | `POST /api/boards` | Validates `name` is required, non-empty |
| | `GET /api/boards/[id]` | Returns board + all tasks (used for initial page load) |
| | `PATCH /api/boards/[id]` | Partial update — name, description, color |
| | `DELETE /api/boards/[id]` | Checks board exists before deleting (404 if not) |
| Tasks | `GET /api/tasks?boardId=` | Requires `boardId` query param, validates board exists |
| | `POST /api/tasks` | Validates `boardId`, `title`, `status` enum, `priority` enum |
| | `PATCH /api/tasks/[id]` | Partial update — only modifies fields that are sent |
| | `DELETE /api/tasks/[id]` | Checks task exists before deleting |

### Design Principles
- **Correct HTTP methods**: GET for reads, POST for creates, PATCH for partial updates, DELETE for removals
- **Proper status codes**: 200 (success), 201 (created), 400 (validation error), 404 (not found), 500 (server error)
- **Validation at the boundary**: All inputs are validated before touching the database — required field checks, enum validation, string trimming
- **Consistent error format**: All errors return `{ error: "message" }` JSON

## Frontend Architecture

### State Management — React Context + useReducer
Chose React Context over Redux or Zustand because:
- The app has a simple, flat state shape (boards list + tasks list)
- Only two pages consume shared state
- `useReducer` provides predictable state transitions with typed actions (`SET_BOARDS`, `ADD_TASK`, `UPDATE_TASK`, etc.)
- No need for middleware, devtools, or async action patterns that Redux provides

### Optimistic Updates
When a user changes a task (status, title, delete), the UI updates immediately via `dispatch()` before the API call completes. If the API call fails, we re-fetch from the server to restore correct state. This makes the app feel instant while maintaining data integrity.

### Component Structure
```
app/page.tsx (Dashboard)
  └── BoardCard          — Board card with link + delete
app/board/[id]/page.tsx (Board Detail)
  ├── FilterSortBar      — Status filter + sort controls
  ├── DndContext          — Drag-and-drop wrapper
  │   ├── TaskColumn      — Droppable status column
  │   │   └── TaskCard    — Draggable task with inline edit
  │   └── DragOverlay     — Floating card clone during drag
  └── CreateTaskModal     — New task form
```

### Service Layer
API calls are abstracted into `boardService.ts` and `taskService.ts`. This separates network concerns from UI components and makes it easy to change the API implementation (e.g., switching from fetch to Server Actions) without touching component code.

### Real-Time Sync (Bonus Feature)
I implemented **cross-tab real-time updates using polling** rather than WebSockets:
- **Why polling**: Next.js 14 API routes are stateless serverless functions. WebSockets require a persistent server process (e.g., `socket.io` + custom `server.ts`), which changes the deployment model and adds complexity. Polling achieves the same user-visible result — changes appear across tabs within seconds — with zero new dependencies.
- **Implementation**: A generic `usePolling(callback, intervalMs)` hook in `lib/hooks/usePolling.ts` uses `useRef` to always call the latest callback and `setInterval` for the tick. The dashboard polls boards every 5s; the board detail page polls tasks every 5s but **skips updates while a drag is active** to avoid disrupting the user mid-interaction.

## What I Would Change

### With More Time
- **Board editing UI**: The PATCH API exists but the frontend modal was deprioritized
- **Task descriptions**: Expandable card detail view for editing descriptions
- **Analytics page**: Dashboard widget showing task completion rates per board
- **Keyboard accessibility**: Full keyboard navigation for drag-and-drop and card interactions
- **Optimistic ID generation**: Generate temporary IDs client-side during creation to avoid waiting for the API response

### Production Improvements
- **Authentication**: User accounts, board ownership, and shared access
- **Rate limiting**: Protect API routes from abuse
- **Input sanitization**: XSS protection beyond what React provides by default
- **Error boundaries**: React error boundaries to catch rendering failures gracefully
- **E2E tests**: Playwright tests covering the full CRUD flow
- **CI/CD pipeline**: Automated build, test, and deploy on push
- **Connection pooling**: PgBouncer or similar for database connection management at scale
