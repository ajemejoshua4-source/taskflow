# TaskFlow

TaskFlow is a student-friendly task manager built with React, Vite, and Supabase. Users can create an account, sign in, and manage their own tasks. The current design and pages are kept as they are.

## Run it on your computer

1. Install Node.js LTS.
2. Clone this project and open its folder in a terminal.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local`.
5. Add your Supabase project URL and publishable key to `.env.local`.
6. Run `npm run dev`, then open the local address printed by Vite.

## Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In the Supabase SQL Editor, run the SQL in `supabase/schema.sql`. It creates the tasks table, gives signed-in users access, and enables Row Level Security (RLS) policies so each user can only read and change their own tasks.
3. Find the project URL and publishable key under **Project Settings → API**.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local`.
5. In **Authentication → URL Configuration**, set the local app URL for development and add the production and preview site URLs to the allowed redirect URLs. Set your deployed URL as the Site URL so confirmation emails return to TaskFlow.

The browser app only needs the public publishable key. Never put a Supabase `service_role` key in a `VITE_` variable or in this repository.

## Accounts and tasks

Use **Create an account** on the sign-in page to register with a name, email, and password. The name is saved in the Supabase user profile. Depending on the Supabase email-confirmation setting, a new user may need to confirm their email before signing in.

Signed-in users can add, view, edit, complete, pause, resume, and delete tasks. Each task is linked to its owner in the database. RLS checks that owner on every database operation; hiding another user's task in the interface is not the security boundary.

If the task table is missing or the database returns an error, TaskFlow shows the error in the workspace. Run the SQL setup above and check the Supabase project settings.

The Team page includes sample profiles for the original design only. They do not switch accounts or grant access to another user's data.

## Environment variables

| Name | Where to get it | Required |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL | Yes |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable (public/anon) key | Yes |

For Vercel, add both variables in **Project Settings → Environment Variables** for Production, Preview, and Development as needed. Redeploy after changing variables because Vite reads them when it builds the site. Vercel uses the Vite build output in `dist`; `vercel.json` sends app routes to `index.html` so direct links such as `/login` keep working.

## Project pages

- **Dashboard:** task totals and recent work.
- **Tasks:** search, filter, create, edit, update status, and delete tasks.
- **Calendar:** view tasks by due date and add tasks for a chosen date.
- **Analytics:** see totals based on your task list.
- **Settings and Help:** change local display preferences and read help.

## Useful commands

- `npm run dev` starts the local Vite development server.
- `npm run build` makes a production build in `dist`.
- `npm run preview` serves the production build locally.
- `npm test` runs the focused date-formatting and CSV-export safety tests.
