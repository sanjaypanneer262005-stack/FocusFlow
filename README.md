# FocusFlow

FocusFlow is a responsive, browser-based productivity workspace for organizing tasks and projects, planning deadlines, reviewing progress, and working in focused Pomodoro sessions. It uses a Midnight Violet design system with dark and light themes.

## Features

- Dashboard with task metrics, a seven-day completion chart, deadlines, project progress, and activity.
- Task management with create, details, edit, status changes, completion, deletion, search, filters, and sorting.
- Project management with project details, task assignments, and automatic progress calculations.
- Monthly calendar with date navigation, task indicators, task details, and date-specific task creation.
- Analytics with date ranges, completion trends, priority and status distribution, project comparisons, and focus-session counts.
- Timestamp-based Pomodoro timer with focus, short break, and long break modes.
- Settings for profile, appearance, productivity defaults, JSON backup import/export, and data clearing.
- LocalStorage persistence. No backend or account service is required.

## Technology

React, Vite, React Router, Recharts, Lucide React, date-fns, CSS, and the browser LocalStorage API.

## Setup

Requirements: Node.js 20.19+ or 22.12+ and npm.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Useful commands:

```sh
npm run lint
npm run build
npm run preview
```

## Data and privacy

Tasks, projects, activity, preferences, theme, timer state, and focus sessions are stored in this browser. Use **Settings → Data management → Export JSON** to create a backup. Import replaces the corresponding application collections after basic structure validation. Clearing application data is destructive and asks for confirmation.

## Project structure

- `src/pages/` contains route-level experiences.
- `src/context/` provides shared application state and hooks.
- `src/services/storageService.js` handles safe LocalStorage reads and writes.
- `src/styles/` contains feature-specific styles; `src/index.css` holds shared design tokens.

## Screenshots

Capture and add screenshots here when preparing a public portfolio or repository release. Suggested views: dashboard, tasks, projects and project details, calendar, analytics, focus timer, settings, and mobile layout. No screenshots are included yet.

## Deployment

The project is configured for Vercel as a Vite single-page app. Set the build command to `npm run build`, output directory to `dist`, and install command to `npm install`. `vercel.json` includes a history fallback for React Router routes.

## Future improvements

Automated component and interaction tests, keyboard-driven global search, and user-controlled notifications can be added without introducing a backend.
