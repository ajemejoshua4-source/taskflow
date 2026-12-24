# TaskFlow v3.0 — Glassmorphism productivity workspace

TaskFlow is a responsive React + Vite task manager. This update redesigns the public landing page and workspace dashboard to follow the supplied lavender/purple glassmorphism reference while keeping the existing pages and task interactions.

## Run locally

1. Install Node.js LTS.
2. Extract this folder and open it in Cursor or VS Code.
3. Open a terminal in the `taskflow-starter` folder.
4. Run `npm install`.
5. Run `npm run dev`.
6. Open the local URL printed by Vite (usually `http://localhost:5173`).

The development command also starts the small Express demo server on port 3001 for the demo login. The task list itself uses JSONPlaceholder.

## Demo login

- Email: `mtrimz@taskflow.demo`
- Password: `password123`

## What's included

- Reference-inspired landing page: “Organize. Plan. Achieve.”, purple CTA buttons, glass checklist illustration, clock graphic, proof/stat cards and four feature cards.
- Redesigned dashboard: dark navy sidebar, translucent lavender surfaces, four live task counters, purple weekly trend chart, interactive to-do list, recent activity and focus card.
- Tasks: load (GET), add (POST), complete/update (PUT), stop/resume, edit and delete (DELETE).
- Calendar: due-date month view.
- Analytics: counts and completion rate calculated from current task state.
- Team, settings, help, notification/inbox popovers, profile menu, global task search and logout confirmation.
- Light and soft-dim themes, responsive layouts and reduced-motion support.

## API and data notes

The task list uses `https://jsonplaceholder.typicode.com/todos`. GET loads sample TODO records; POST, PUT and DELETE are simulated by JSONPlaceholder and are not permanently stored on its server. TaskFlow updates its React state so changes are visible during the current session. Refreshing the page reloads the original API sample data. Priority, due dates and stopped status are extra app-side fields because the JSONPlaceholder TODO resource does not provide them.

The Express server in `server/` supports the local demo login and is started by `npm run dev`.

## React concepts for the assignment

- `useEffect`: loads the initial task data after the app mounts.
- `useState`: stores tasks, loading/error states, notifications, filters, theme and interface state.
- `fetch`: sends GET, POST, PUT and DELETE HTTP requests.
- `response.json()`: parses JSON response data.
- `map` and `filter`: update and display task data.
- React Router: changes pages without a full browser reload.

## Defence explanation

“When the application loads, useEffect runs a GET request to JSONPlaceholder. The response is converted from JSON and stored in React state using setTasks. When a user creates a task, the app sends a POST request. When the user deletes a task, it sends a DELETE request. JSONPlaceholder simulates these write operations, so React state is updated to show the change in the interface. The analytics page calculates totals from that same task state.”
