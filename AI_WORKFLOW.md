# AI Workflow

## Tool Used

I used **Claude Code** (Anthropic's CLI agent) as my primary AI development tool throughout the assessment. Claude Code runs in the terminal and has direct access to the filesystem, allowing it to read, write, and edit files, run shell commands, and iterate on code without context-switching between an editor and a chat window.

## Example Prompts

1. **"Create a Prisma schema with Board and Task models. Board has id, name, description, color, timestamps. Task has id, title, description, status enum (todo/in_progress/done), priority enum (low/medium/high), timestamps, and a foreign key to Board with cascade delete."**
   - This worked well on the first pass. The generated schema matched the PRD requirements exactly, including the enum types and the `onDelete: Cascade` relation.

2. **"Build the Next.js API route handlers for /api/boards (GET list with task counts, POST create with validation) and /api/boards/[id] (GET with tasks, DELETE). Use Prisma, return proper HTTP status codes (200/201/400/404/500), validate required fields, and wrap everything in try-catch."**
   - The generated API routes were solid. I reviewed and adjusted minor details like the specific error messages and making sure the board-not-found check ran before the delete operation.

3. **"Create a FilterSortBar component with a status filter dropdown (All/To Do/In Progress/Done) and a sort dropdown (Date Created/Priority) with direction toggle."**
   - The component structure was correct but I manually adjusted the styling to match the glassmorphism design system already established in globals.css.

## My Process

### What I Used AI For
- **Project scaffolding**: Initial Next.js setup, Prisma schema, and project structure
- **API route generation**: CRUD endpoints for boards and tasks with validation and error handling
- **Component scaffolding**: Base structure for UI components (modals, cards, columns)
- **State management**: React Context store with useReducer pattern
- **Drag-and-drop**: Integration of @dnd-kit/core for Kanban drag between columns
- **TypeScript types**: Shared type definitions, enums, and constants

### What I Coded Manually
- **UI design decisions**: Glassmorphism design system (glass utilities, color palette, spacing)
- **Component styling**: Tailwind class compositions, hover states, transitions, responsive breakpoints
- **State flow**: How optimistic updates work with API fallback on failure
- **Edge case handling**: Click-vs-drag threshold, disabled drag during edit, filtered column behavior
- **Integration wiring**: Connecting components to the store, passing props, event handlers

### Where AI-Generated Code Needed Fixes
- Initial filter implementation filtered tasks in a flat list; I restructured it to hide entire columns when filtering by status, which is more natural for a Kanban board
- The drag-and-drop overlay needed manual tuning — the initial opacity and transform values didn't feel right until I tested with real cards
- Some generated Tailwind classes conflicted with the glass utility classes and needed manual resolution

## Time Management

| Time Block | What I Built |
|------------|--------------|
| 0–15 min | Project setup: Next.js, Prisma, PostgreSQL, schema, migrations, seed data |
| 15–45 min | API routes: Full CRUD for boards and tasks with validation |
| 45–75 min | Frontend: Dashboard, board detail page, task columns, create modals |
| 75–100 min | Interactions: Inline title editing, status changes, delete with confirmation, filter/sort bar |
| 100–115 min | Polish: Drag-and-drop between columns, responsive layout, loading states |
| 115–120 min | Documentation: README, this document, architecture doc |

### Bonus Feature Implemented
I chose **Option B — Real-Time Updates** using a 5-second polling approach. I created a generic `usePolling` hook and wired it into both the dashboard (board list) and board detail page (task list). Polling pauses during drag operations to avoid disrupting the user. I chose polling over WebSockets because Next.js 14 API routes are stateless — WebSockets would require a custom server wrapper and add significant complexity for the same user-visible result.

### What I Would Add With More Time
- Board editing UI (the PATCH API exists but the frontend modal was deprioritized)
- Task description expansion/editing
- Analytics dashboard with task completion percentages
- Keyboard navigation for accessibility
- Animated column transitions when filtering
