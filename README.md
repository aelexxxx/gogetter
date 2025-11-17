# Next.js 14 App with Tailwind CSS

A minimal Next.js 14 application with Tailwind CSS, featuring pages for Tasks, Journal, and Progress. The Tasks page includes a fully editable to-do list with Supabase integration for data persistence.

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Copy `.env.example` to `.env.local` and fill in your Supabase credentials (or use the provided `.env.local` file if it already exists).

2. Set up the database table in Supabase:
   - Go to your Supabase project dashboard
   - Navigate to the SQL Editor
   - Run the SQL from `supabase-setup.sql` to create the `tasks` table

### 3. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Pages

- **Home** (`/`) - Landing page with navigation cards
- **Tasks** (`/tasks`) - Editable task management page with Supabase integration
  - Add new tasks
  - Edit existing tasks (click Edit button or double-click)
  - Mark tasks as complete/incomplete
  - Delete tasks
- **Journal** (`/journal`) - Guided journaling workspace
  - Capture title, narrative, and mood tags
  - Visualize mood distribution and see recent reflections
  - Auto-refresh option to pull the latest entries from Supabase
- **Progress** (`/progress`) - Cross-page insights dashboard
  - Weekly trends for completed tasks and journal entries
  - Summary cards for completion rate, reflection cadence, and streaks
  - Highlights of recent wins plus dominant mood signals

## Tech Stack

- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- Supabase (Database & Backend)

## Database Schema

The `supabase-setup.sql` file provisions both the `tasks` and `journal_entries` tables (with row-level security and helpful indexes). Run it once in the Supabase SQL Editor to create everything you need for the Tasks, Journal, and Progress experiences.

