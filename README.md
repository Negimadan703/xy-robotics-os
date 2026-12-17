# XY Robotics OS

The operating system for hardware teams — projects, tasks, bills of materials and engineering documentation in one workspace, with permissions that match how a robotics team actually works.

This repository contains the approved product requirements document and a working front-end prototype of the web app.

## What's in the prototype

- **Role-aware access** — Owner, Project Lead, Project Member and Project Viewer permissions are enforced from the workspace down to a single task. Controls the current role cannot use are hidden or disabled.
- **Home** — KPIs, items needing attention, assigned work, portfolio table, recent activity, owner approvals and workload.
- **Projects** — portfolio filters, progress rolled up from leaf work items (cancelled work excluded), status breakdown, team and activity log.
- **Tasks** — grouped by status, subtasks, blockers, comments and an inline task drawer. A task cannot be completed while it has open subtasks or blockers.
- **BOM** — parts and suppliers with inline status updates and a live extended-cost roll-up.
- **Documentation** — markdown docs with version history and restore-as-new-version.
- **Team** — membership, join requests, role changes and project lead handover with Owner approval.
- **Cross-cutting** — scoped `Ctrl+K` search, notifications, archive/restore (no destructive deletes), offline read-only mode, dark theme by default with light mode, and responsive layouts down to phone widths.

## Try it

No build step is required.

```powershell
cd website
python -m http.server 4173
```

Then open <http://localhost:4173/>.

- **Sign in:** the email is prefilled; any password works (demo login, no credentials leave the browser).
- **Switch roles:** use the demo role switcher in the sidebar (or the top bar when the sidebar is collapsed) to view the app as Owner, Lead, Member or Viewer.
- **Demo clock:** 11 December 2026.

Data lives in memory and reloads to the seeded "Vega Robotics" workspace. Login session, role and theme persist in `localStorage`.

## Tech

Vanilla HTML, CSS and JavaScript — a small hash-routed single-page app with no dependencies or build tooling. Hand-written CSS design system with dark and light tokens.

```
website/
  index.html          app shell
  css/styles.css      design system and responsive rules
  js/data.js          seeded demo workspace
  js/core.js          helpers, permissions, shell, icons
  js/pages-home.js    login, home, projects, my tasks, team, settings
  js/pages-project.js project tabs, BOM, docs, activity
  js/overlays.js      notifications, command palette, task drawer
  js/modals.js        modal forms
  js/events.js        routing, rendering and event handlers
```

## Status and next step

The prototype is front-end only: Firebase Auth and Firestore are the planned backend, replacing the seeded `window.DB` data and in-memory mutations.

## Documentation

- `XY Robotics OS - Web PRD V2.0.md`
- `XY Robotics OS - Web PRD V2.0.docx`
