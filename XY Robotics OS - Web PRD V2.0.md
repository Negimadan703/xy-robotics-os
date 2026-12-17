# XY ROBOTICS OS (XY OS)
## Web Application Product Requirements Document

**Version:** V2.0 (web-first) | **Platform:** Responsive web application | **Backend:** Firebase | **Design direction:** Professional enterprise engineering software

**Supersedes:** V1.1 (Android APK). The native Android app is deferred to V2; nothing in this document depends on it.

> **Status:** Build-ready. Every blocker raised in the V1.1 review has a binding decision in **Appendix A — Decision Log (D1–D17)**. No section of this PRD contains an unresolved product decision.

---

## 1. Product Vision

XY OS is a focused operating system for robotics, electronics, mechanical, automation and hardware companies. It brings together projects, tasks, team management, BOMs, suppliers, documentation, external technical links, notifications and activity tracking in one browser-based workspace.

It should feel like the internal operating system of a robotics company, not a generic project-management tool. The web client is a desktop-class tool first: dense data, keyboard speed, clear hierarchy. It must remain fully usable on a tablet and on a phone browser.

### 1.1 Positioning

- **For:** hardware and robotics teams of 5–200 people who currently run on spreadsheets, chat and shared drives.
- **Against:** generic PM tools (Jira, Asana, Monday) that have no BOM, no supplier list, no project-lead handover and no engineering documentation versioning.
- **Promise:** one place where a robotics project's plan, parts, documents and people stay consistent, with an audit trail that cannot be edited.

### 1.2 V1 Out of Scope

Native apps, file uploads, CAD/video/PDF storage, inventory, purchasing, project budgets, enterprise SSO/SAML, multi-workspace per user, global cross-object search, chat, Gantt charts, time tracking, public API, email notifications, billing.

---

## 2. Goals and Success Metrics

### 2.1 Product Goals

1. A company can stand up a workspace and run a real project end-to-end without training.
2. Permissions are understandable: a user always knows why they can or cannot do something.
3. Engineering data (BOM, documents, links) lives next to the plan instead of in a separate tool.
4. Every important change is attributable and permanent.

### 2.2 Success Metrics (V1 targets)

| Metric | Definition | Target |
|---|---|---|
| Activation | Workspace created, first project created, 3 tasks added, within 7 days | 60% of new workspaces |
| Weekly active members | Member performs ≥1 write action in 7 days | 55% of approved members |
| Task throughput | Tasks moved to DONE per active project per week | ≥ 8 |
| Documentation adoption | Projects with ≥1 document revision | 40% |
| BOM adoption | Projects with ≥5 BOM lines | 35% |
| Notification opt-in | Users granting browser push permission | ≥ 50% |
| Comment participation | Members (not Leads) writing comments | ≥ 30% of Members |
| Error rate | Failed callable mutations / total mutations | < 0.5% |

### 2.3 V1 Success Criteria (testable)

A robotics company can, entirely in a browser:

1. Create a workspace with currency, time zone and measurement system.
2. Let a signed-in user discover the workspace, request to join, and be approved with a role.
3. Hold multiple Owners, transfer ownership, and prevent the last Owner from leaving.
4. Create projects with a Lead, including a company Member as Project Lead.
5. Hand over Project Lead with nominee acceptance and Owner approval.
6. Guarantee that a user never sees a project they hold no project role in.
7. Manage tasks with statuses, comments, one-level subtasks, dependencies, labels and mentions.
8. See progress calculated automatically and correctly, including cancelled work.
9. Manage BOM lines and suppliers with automatic line totals in the workspace currency.
10. Write versioned documentation, restore an old revision, and store external links.
11. Receive web push and in-app notifications, with per-category preferences.
12. Use role-specific dashboards and My Work.
13. See full project activity, and major company activity as Owner.
14. Keep all history: no destructive delete anywhere in the UI.
15. Be blocked from every edit while offline, with a clear explanation.

---

## 3. Personas

| Persona | Company role | Primary need |
|---|---|---|
| **Founder / Owner** | OWNER | See everything, control access, know what is at risk |
| **Engineering Lead** | LEAD | Run several projects, add people, keep BOM and docs current |
| **Engineer / Technician** | MEMBER | Know my tasks, update status, comment, edit parts I own |
| **Client / Advisor / Investor** | VIEWER | Watch progress without changing anything |

---

## 4. Platform and Architecture

### 4.1 Client

- Single-page web application, responsive from 360 px to ultrawide.
- Desktop-first layout (primary target ≥ 1280 px): persistent left navigation, content canvas, contextual right panel.
- Supported browsers: last 2 major versions of Chrome, Edge, Firefox and Safari. Chrome and Edge are the primary targets.
- No offline-capable PWA shell in V1. Service worker exists only for push notifications.

### 4.2 Firebase Services

| Service | Use |
|---|---|
| Firebase Authentication | Email/password and Google sign-in, verification, password reset, re-authentication |
| Cloud Firestore | All application data |
| Cloud Functions (2nd gen, Blaze) | All mutations, audit, progress, notifications, scheduled jobs |
| Firebase Cloud Messaging (Web) | Push notifications |
| Firebase Storage | Profile image and workspace logo only, ≤ 2 MB, server-resized |
| App Check (reCAPTCHA Enterprise) | Attestation for callables and Firestore reads |
| Crashlytics / Error Reporting | Client error reporting |

### 4.3 Trust Model

The browser is untrusted.

- **All writes go through Callable Cloud Functions.** No client code writes business collections directly. Security rules deny all client writes.
- **Reads go directly to Firestore** through listeners and paginated queries, filtered by access and protected by rules.
- Rules and Cloud Functions are the only source of truth. UI hiding is presentation, never protection.

### 4.4 Environments

- `dev`, `staging`, `prod` as separate Firebase projects.
- Seeded demo data is allowed only in `dev`. `prod` starts empty (Section 18.7).
- Firestore daily export to a Cloud Storage bucket in `prod`.
- Budget alert at 70% and 100% of the agreed monthly Blaze ceiling.

---

## 5. Authentication and Onboarding

### 5.1 Flow

```
Landing → Sign in / Register → Email verification (if password sign-up)
        → Workspace check
             ├─ has workspace → App shell (role-based home)
             └─ no workspace  → Create Workspace | Join Workspace
```

### 5.2 Account Rules

- Email/password with verification required before workspace actions.
- Google sign-in allowed; the account is linked by verified email.
- Password reset by email.
- Display name required. Profile image optional.
- One account, one workspace in V1 (D4).

### 5.3 Session and Re-authentication

- Session persists across reloads; "Remember me" is default on.
- Sensitive actions require recent re-authentication (≤ 10 minutes): change email, change password, deactivate account, transfer ownership.
- "Sign out of all other sessions" is available in Settings → Security. V1 does not list individual devices.

### 5.4 First-Run Experience

1. After registration, the user lands on the workspace gate, never on an empty dashboard.
2. Create Workspace asks for: name (required), logo (optional), description (optional), base currency, time zone, measurement system.
3. The creator becomes OWNER of an empty workspace.
4. A three-step checklist appears on the empty dashboard: *Create a project → Add your team → Add the first task*. It disappears when complete and can be dismissed.

---

## 6. Workspace Lifecycle

### 6.1 Create

Fields: name, logo, description, base currency, time zone, measurement system, `discoverable` (default true). The workspace starts completely empty. No demo data is ever created in production.

### 6.2 Discovery and Join

- The workspace directory is visible only to signed-in users **without a workspace** (D17).
- The listing shows name, logo and description only. Members, projects and all other data are never exposed.
- A user may have one pending join request at a time and may send at most 5 requests per day.
- Request state starts as `PENDING`. The user is not a member until approved.
- The Owner is notified and approves or rejects. On approval the Owner selects MEMBER, VIEWER or LEAD.
- A rejected user may re-request after 7 days.
- A workspace with `discoverable = false` does not appear in the directory; joining then requires an Owner-issued workspace code (optional field on the join screen).

### 6.3 Join Request State Machine

`PENDING → APPROVED | REJECTED | WITHDRAWN | EXPIRED (30 days)`

Only the requester can withdraw; only the Owner can approve or reject.

### 6.4 Leave Workspace

- A member may leave at any time. Leaving deactivates the membership and preserves all history.
- The last remaining Owner cannot leave, deactivate or delete their account until ownership is transferred.
- A user who leaves may request to join another workspace immediately; their old workspace data stays intact and inaccessible.

### 6.5 Workspace Archive and Closure (D11)

- **Archive (Owner only):** the workspace becomes read-only for everyone. Data, history and exports are preserved. The Owner can unarchive.
- **Closure:** archive, then request closure through support. A 30-day grace period applies, after which the workspace is closed and data is retained for 12 months for legal/audit purposes, then purged.
- **Transfer:** promote the new Owner, then step down. Ownership is never transferred in a single irreversible action.

---

## 7. Roles and Permissions

### 7.1 Two Layers

| Layer | Values |
|---|---|
| Company role | OWNER, LEAD, MEMBER, VIEWER |
| Project role | PROJECT_LEAD, PROJECT_MEMBER, PROJECT_VIEWER |

**Final rule: Company Role ≠ Project Role.** A company Member can be Project Lead of Project A, Project Member of Project B, and have no access to Project C. The Owner is the only role with automatic visibility across all projects.

### 7.2 Company Role Ceiling

| Company role | Highest project role allowed |
|---|---|
| OWNER | PROJECT_LEAD |
| LEAD | PROJECT_LEAD |
| MEMBER | PROJECT_LEAD |
| VIEWER | PROJECT_VIEWER |

The UI clamps the selection and explains the clamp inline. Rules clamp server-side regardless of what the client sends.

### 7.3 Company Capability Matrix

| Capability | Owner | Lead | Member | Viewer |
|---|---|---|---|---|
| Company Dashboard | ✓ | ✗ | ✗ | ✗ |
| My Work | ✓ | ✓ | ✓ | ✓ |
| View all projects | ✓ | ✗ | ✗ | ✗ |
| View assigned projects | ✓ | ✓ | ✓ | ✓ |
| Create project | ✓ | ✓ | ✗ | ✗ |
| Assign Project Lead at creation | Anyone eligible | Self only | ✗ | ✗ |
| Create tasks / BOM / docs / links | ✓ | In own projects | In own projects | ✗ |
| Create and use suppliers | ✓ | ✓ | ✓ | ✗ |
| Edit or archive suppliers | ✓ | ✓ | ✗ | ✗ |
| Manage workspace settings | ✓ | ✗ | ✗ | ✗ |
| Approve join requests | ✓ | ✗ | ✗ | ✗ |
| Promote Viewer → Member | ✓ | ✓ | ✗ | ✗ |
| Promote to Lead or Owner | ✓ | ✗ | ✗ | ✗ |
| Remove or deactivate a member | ✓ | ✗ | ✗ | ✗ |

### 7.4 Project Capability Matrix (object-level, D1)

| Action | Project Lead | Project Member | Project Viewer | Owner |
|---|---|---|---|---|
| View project, tasks, BOM, docs, links, activity | ✓ | ✓ | ✓ | ✓ |
| Add project member | ✓ | ✗ | ✗ | ✓ |
| Remove project member (not the Lead) | ✓ | ✗ | ✗ | ✓ |
| Change project role Member ↔ Viewer | ✓ | ✗ | ✗ | ✓ |
| Promote to Project Lead | via handover | ✗ | ✗ | ✓ direct |
| Propose Project Lead handover | ✓ | ✗ | ✗ | ✓ |
| Edit project name, description, dates, status | ✓ | ✗ | ✗ | ✓ |
| Archive / unarchive project | ✗ | ✗ | ✗ | ✓ |
| Create task or subtask | ✓ | ✓ | ✗ | ✓ |
| Edit any task | ✓ | ✗ | ✗ | ✓ |
| Edit a task they created or are assigned to | ✓ | ✓ | ✗ | ✓ |
| Assign or reassign a task (own/assigned) | ✓ | ✓ | ✗ | ✓ |
| Change status of a task assigned to them | ✓ | ✓ | ✗ | ✓ |
| Add or remove dependencies (own/assigned) | ✓ | ✓ | ✗ | ✓ |
| Cancel a task | ✓ | own, if not DONE | ✗ | ✓ |
| Comment | ✓ | ✓ | ✗ | ✓ |
| Edit own comment (15 min) | ✓ | ✓ | ✗ | ✓ |
| Create label | ✓ | ✗ | ✗ | ✓ |
| Apply existing label (own/created tasks) | ✓ | ✓ | ✗ | ✓ |
| Create / edit BOM lines | ✓ | ✓ | ✗ | ✓ |
| Create and use suppliers | ✓ | ✓ | ✗ | ✓ |
| Create / edit documentation | ✓ | ✓ | ✗ | ✓ |
| View document history | ✓ | ✓ | ✗ | ✓ |
| Restore a document revision | ✓ | ✓ | ✗ | ✓ |
| Create / edit external links | ✓ | ✓ | ✗ | ✓ |
| View full project activity | ✓ | ✓ | ✓ | ✓ |

**Project Viewer is strictly read-only. The Owner has all rights in every project.**

### 7.5 Enforcement Rules

- Access check: `isOwner(workspaceId) || uid in project.memberIds`. Never implement "if role == LEAD show all projects".
- Every callable re-checks role and ceiling server-side. The client never sends its own role.
- Query results are always pre-filtered by accessible project IDs; rules do not filter results.
- Every denied action returns a typed error code (`PERMISSION_DENIED`, `ROLE_CEILING`, `LAST_OWNER`) that the UI explains in plain language.

### 7.6 Company Role Changes

| Change | Who |
|---|---|
| Choose role at join approval | Owner |
| Viewer → Member | Owner or Lead |
| Member or Viewer → Lead | Owner only |
| Any demotion | Owner only |
| Promote anyone to Owner | Owner only |
| Remove or deactivate a member | Owner only |

Every role change is logged and notifies the affected user.

### 7.7 Ownership Rules

- Multiple Owners are allowed.
- An Owner can promote any member to Owner.
- No Owner can demote, remove or deactivate another Owner.
- An Owner can step down to Member voluntarily.
- The last remaining Owner cannot step down, leave, deactivate or delete their account. Enforced in Cloud Functions and rules.

---

## 8. Projects

### 8.1 Fields

name, description, status, progress, Project Lead, start date, deadline, members, archived flag, created/updated metadata.

### 8.2 Statuses and Archive (D7)

Statuses: `PLANNING`, `ON TRACK`, `AT RISK`, `BLOCKED`, `COMPLETED`.

Archive is a separate boolean, not a status. Owner-only. Archived projects are read-only, excluded from dashboards and counters, and remain searchable with an "Archived" badge. Only the Owner can unarchive.

Status is changed manually by the Project Lead or Owner. The app shows a suggestion banner when tasks are overdue; it never changes status automatically. "At risk" on dashboards counts only the manual `AT RISK` status (D15).

### 8.3 Progress (automatic)

```
work item = a task/subtask with no children, or whose children are all cancelled
progress  = DONE work items ÷ total work items × 100
```

- Parent tasks with active children are never counted.
- Cancelled work items are excluded from both numerator and denominator.
- If there are zero work items, progress is `null` and the UI shows "No work items".
- Calculated by Cloud Functions on every task write and on cascade. Never editable by hand.

### 8.4 Dates

- Start date cannot be after deadline.
- All timestamps stored in UTC. Dates display in the workspace time zone, with a per-user override.
- Deadline reminders use the workspace time zone.

### 8.5 Project Creation

- **Owner:** chooses the Project Lead (self, a Lead or a Member) and adds members.
- **Lead:** becomes Project Lead automatically, then adds members.
- **Member or Viewer:** cannot create projects.

### 8.6 Project Member Lifecycle (D5)

- **Add:** Project Lead or Owner. Role selected and clamped by company ceiling.
- **Remove:** Project Lead (except the current Lead) or Owner. Access is revoked immediately; history remains.
- **Change role:** Project Lead can move a member between PROJECT_MEMBER and PROJECT_VIEWER. Only the Owner or a handover can create a PROJECT_LEAD.
- **Lead departure:** if the Project Lead is removed, deactivated or leaves the workspace, the Owner is notified and must assign a new Lead. Until then the Owner manages the project.
- Exactly one Project Lead per project; Owner rights are an override, not a second Lead (D16).

### 8.7 Project Lead Handover (D6)

```
PROPOSED ──accept──> PENDING_OWNER ──approve──> APPROVED
    │                     │
    ├──decline──> DECLINED └──reject──> REJECTED
    ├──cancel───> CANCELLED
    └──72h──────> EXPIRED
```

1. The current Project Lead (or Owner) proposes a nominee.
2. The nominee must be a workspace member with company role ≥ MEMBER and must already be a project member. If not, the Lead adds them first.
3. The nominee accepts or declines within 72 hours.
4. On acceptance the request moves to the Owner, who approves or rejects.
5. Only on approval does the role change. The old Lead becomes PROJECT_MEMBER.
6. One active handover per project. Every step is logged and all parties are notified.

---

## 9. Tasks

### 9.1 Fields

title, description, project, assignee, priority, status, deadline, labels, parent task, blocked-by list, cancelled flag, created by/at, updated by/at, completed at.

### 9.2 Statuses (D2)

`TODO`, `IN PROGRESS`, `BLOCKED`, `REVIEW`, `DONE`, `CANCELLED`.

- Cancelling is a status change, not a delete. A cancelled task is visibly struck through and greyed.
- A cancelled task cannot be moved to DONE. It can be reopened by a Lead/Owner.
- Cancelled tasks are excluded from progress and satisfy blockers.

### 9.3 Priorities

`LOW`, `MEDIUM`, `HIGH`, `URGENT`.

### 9.4 Assignment

Tasks can only be assigned to users who hold a project role in that project, including the Project Lead and Owner. A Viewer cannot be assigned.

### 9.5 Completion Rules

- A parent task cannot be set to DONE until all its non-cancelled subtasks are DONE.
- A task with open blockers cannot be set to DONE. Blockers that are DONE or CANCELLED count as resolved.
- Reopening a parent does not reopen its subtasks.

### 9.6 Subtasks

Task records with `parentTaskId`. One level only. A subtask cannot have subtasks; the UI hides the control and rules reject it.

### 9.7 Dependencies

- `blockedBy[]` may reference tasks in the same project only.
- Circular dependencies are rejected by the Cloud Function using a graph check.
- A task with open blockers shows a blocked indicator.

### 9.8 Labels (D13)

- Labels are **project-scoped**: name, color, created by.
- Project Lead and Owner create labels.
- Project Members may apply existing labels to tasks they created or are assigned to.
- Task lists and boards filter by one or more labels.

### 9.9 Comments (D12)

Stored at `tasks/{taskId}/comments/{commentId}`: `authorId`, `text`, `mentions[]`, `createdAt`, `editedAt`, `projectId`, `workspaceId`.

- Project Lead, Project Member and Owner can comment. Project Viewers can read comments only.
- No deletion. Authors can edit their own comment within 15 minutes; it then locks and shows an "edited" mark.
- Comments support plain text, line breaks, links and @mentions.

### 9.10 @Mentions

- Typing `@` in a comment, task description or document lists only users with access to the project.
- A mention sends an in-app and push notification.
- A user without access can never be mentioned or notified about the project.

### 9.11 Task List Behaviour

- Default sort: status group, then deadline, then priority.
- Filters: assignee, status, priority, label, overdue, created by me, assigned to me.
- Views: list and board. Board columns follow status order.
- Every filter is applied server-side within the accessible project scope.

---

## 10. BOM and Suppliers

### 10.1 BOM Lines (D8: single collection)

Stored at `bomItems/{itemId}` — there is no separate `boms` header collection.

Fields: part name, manufacturer, part number, required quantity, unit of measure, unit price, total cost, supplier, status, created/updated by and at.

- `totalCost = requiredQuantity × unitPrice`, recalculated on write and stored for sorting.
- Status: `NEEDED`, `ORDERED`, `RECEIVED`, `CANCELLED`.
- Prices in the workspace currency.
- No stock tracking, no availability, no shortage calculation.
- Project Members can create and edit BOM lines; Viewers cannot.

### 10.2 Suppliers (D14)

Fields: name, contact person, phone, email, website, category, notes, archived, created/updated by and at.

- Workspace-level reference list.
- Members can create a supplier inline from a BOM line and use it. Lead and Owner can edit or archive suppliers.
- Archived suppliers stay on historical BOM lines but cannot be selected for new ones.
- Everyone with project access can see the supplier attached to a BOM line.

### 10.3 Currency Lock

The workspace currency cannot change once any BOM line with `unitPrice > 0` exists (D: priced record). The setting is shown read-only with an explanation.

---

## 11. Documentation and Versioning (D9)

### 11.1 Editor

- Markdown with a formatting toolbar: headings, bold, italic, bullets, numbered lists, checklists, links, code blocks, tables.
- Live preview toggle.
- Character counter; 200 KB per revision, validated client-side and in rules.
- Autosave of a local draft every 30 seconds (browser storage only, never Firestore).
- Explicit **Save** button and `Ctrl/Cmd + S`. Autosave never creates a revision.

### 11.2 Revisions

- Every successful save creates an immutable revision at `documents/{docId}/revisions/{revisionId}` with `content`, `versionNumber`, `editedBy`, `editedAt`, `changeNote` (optional), `sizeBytes`.
- The document stores `currentVersion`.
- Concurrent edit protection: the save carries `baseVersion`. If it is stale, the server returns `409 VERSION_CONFLICT`; the UI offers "Reload latest", "Overwrite with mine" (creates a new revision) or "Copy my text".
- Restoring an older revision creates a **new** revision with that content. History is never rewritten or deleted.

### 11.3 Access

- Project Lead, Member and Owner can view history and restore.
- Project Viewer sees the current version only.
- Viewers can still see "documentation updated" events in the project Activity tab as metadata, never revision content.

### 11.4 External Links

Fields: resource name, type (datasheet, repository, CAD viewer, supplier page, other), description, URL, project, created by/at.

- "Open link" opens in a new tab with `rel="noopener noreferrer"`.
- Edits are logged to project activity.
- No uploads in V1.

---

## 12. Notifications

### 12.1 Channel Model

- **In-app notification center** is always available and authoritative.
- **Web push** is best-effort and depends on browser permission and service worker support.
- Email notifications are out of scope for V1.

### 12.2 Types and Categories

| Category | Types | Locked |
|---|---|---|
| Tasks | task assignment, task reassignment, task due soon, task overdue | No |
| Mentions | @mention in comment, task or document | No |
| Project updates | project assignment, project status change, member added/removed, documentation updated, external link added | No |
| Membership | join request (Owners), join approved/rejected, role change, member left | Partly locked |
| Handover | handover proposed, accepted, declined, approved, rejected | Yes |

Locked categories always deliver in-app and push: role changes, Project Lead assignment and handover, join requests for Owners.

### 12.3 Web Push Permission Flow

1. On first successful entry into a workspace, show an in-app explanation sheet: *"Get alerted about tasks, mentions and role changes."*
2. The sheet's **Enable notifications** button triggers the browser permission prompt (requires a user gesture).
3. If granted, register the FCM token and enable push.
4. If denied or dismissed, continue silently. Show a dismissible banner and a Settings row ("Notifications are off") with an **Enable** button that re-opens the prompt when the browser allows it, or explains how to reset the site permission.
5. Never prompt automatically again.

### 12.4 Browser Support

- Chrome, Edge and Firefox: full web push support.
- Safari 16.4+: web push only when the site is installed to the Home Screen as a PWA. The Settings screen detects this and shows instructions.
- Unsupported browsers: in-app center only, with an explanatory line.

### 12.5 Notification Center

- Bell icon with unread count.
- Grouped by day, newest first, cursor-paginated (25 per page).
- Tap opens the related object and marks the item read.
- Actions: mark as read, mark all as read, hide read items.
- Users can never permanently delete notifications; read items expire after 90 days via Firestore TTL (D10). Unread items do not expire.

### 12.6 Preferences

Per user, per category: push on/off, in-app on/off. Locked categories render as "Always on" with a lock icon. Preferences are stored in `userSettings`.

### 12.7 Delivery Rules

- A notification is only ever delivered to a user who currently has access to the object.
- On role removal, pending notifications for that object are hidden immediately.
- FCM tokens are refreshed on login and pruned on `UNREGISTERED` responses.

---

## 13. Search (D8)

V1 search is scoped, never global.

### 13.1 Project Search

Inside an open project, a search field covers tasks, BOM lines, documents, external links and project members. Results are grouped by type, 20 per page, 300 ms debounce, minimum 2 characters. Every result opens in context.

### 13.2 Workspace Search

For authorized users, search project names, members and suppliers. Results respect access at query time.

### 13.3 Implementation

- Denormalized lowercase fields (`titleLower`, `nameLower`, `partNumberLower`).
- Prefix match using range queries (`>= term`, `<= term + \uffff`).
- Multi-project queries chunk accessible project IDs into groups of 30 for Firestore `in` limits.
- Global search (across all object types at workspace level) and fuzzy matching are V2, using an external index with secured API keys.

---

## 14. Activity and Audit

### 14.1 Project Activity

Every project has an Activity tab listing every change, newest first: project edits and status changes, task create/edit/assign/status/cancel, comments, subtasks, dependencies, labels, BOM changes, document revisions and restores, link changes, member add/remove/role change, Lead assignment and handover steps.

- Each entry shows actor, what changed, when, and opens the related item.
- Filters: person, type (tasks, BOM, documentation, team, project), date range.
- Visible to Project Lead, Member, Viewer and Owner. Nobody else.
- Cursor-paginated, 50 per page.

### 14.2 Major Activity (Owner only)

The Company Overview shows a short feed of major events only:

- Project created, completed, blocked, at risk, archived or unarchived.
- Project Lead assigned or changed, including handover approved.
- Join request approved or rejected, member joined, left or deactivated.
- Company role changes and ownership changes.
- Workspace settings changed.

Everyday work appears only in the project Activity tab. Tapping a major event opens the project or person.

### 14.3 Audit Events

Always recorded, never editable or deletable by users: project created/archived, company role changes, ownership changes, join approved/rejected, project member added/removed/role changed, Project Lead assigned, handover proposed/accepted/approved/declined/rejected/expired, task assigned, BOM updated, project/task status changes, document revisions.

### 14.4 Retention (D10)

- Activity logs are retained indefinitely and paginated.
- A monthly rollup job writes aggregate counters for the Company Dashboard so the feed never scans full history.
- Records are written only by Cloud Functions; client write access is denied.

---

## 15. Offline and Connectivity (D3)

**Offline edits are not accepted. The app never saves, queues or syncs anything created without a connection.**

### 15.1 Behaviour

- Users can read data already loaded in the current tab while offline. After a reload, only shell and cached assets are available.
- Every create/edit control is blocked while offline.
- A persistent banner reads: *"You are offline. Edits are not accepted."*
- Tapping a blocked action explains that reconnection is required.
- If the connection drops while a form is open, Save is disabled and the entered text is preserved locally until the user reconnects or discards it.
- On reconnect, the user must press Save again. Nothing is auto-submitted.

### 15.2 Implementation

- No Firestore persistence. All mutations are Callables, which fail fast when offline instead of queueing.
- `navigator.onLine` plus a server health probe gates the UI.
- Every callable carries an idempotency key; retries are safe.
- A callable that times out is treated as failed, and the UI reconciles by re-reading the object. There is no local optimistic state for writes.
- Reads use Firestore listeners; write confirmation comes only from the callable response.

---

## 16. Dashboards

| Role | Dashboard | Content |
|---|---|---|
| Owner | **Company Overview** | Total, active, completed, blocked and at-risk projects; open and overdue tasks; team overview; pending join requests; major activity feed; project cards (name, Lead, status, progress, deadline, team size, open tasks, alerts) |
| Lead | **My Projects** | Only projects where they hold a project role: progress, tasks, deadlines, blocked tasks, BOM status, recent activity, team |
| Member | **My Work** | My projects and project roles, assigned tasks by status, deadlines, personal progress, recent activity |
| Viewer | **Read-only overview** | Accessible projects only; no create or edit controls |

- My Work is also reachable from Profile for every role.
- Counters use maintained aggregate documents updated by Cloud Functions; `count()` is allowed for ad-hoc lists only.
- "At risk" means manual status only (D15).
- All cards and lists have defined empty states.

---

## 17. Settings

Reached from **Profile → Settings**. User sections are visible to everyone; workspace administration is Owner-only. Anything unusable is hidden, not disabled.

1. **Account** — name, profile image, department; view email; change email (re-auth); change password; sign out.
2. **Appearance** — Dark (default), Light, System.
3. **Notifications** — per-category push/in-app toggles; locked categories shown as "Always on"; browser permission status with an enable/reset action; link to the notification center.
4. **Date, time and units** — display time zone override; 12/24-hour; currency and measurement system read-only with explanation.
5. **Security** — sign out of all other sessions; re-authentication for sensitive changes.
6. **My workspace** — name, logo, description; my company role and project roles; leave workspace (blocked for the last Owner).
7. **Workspace administration (Owner)** — edit workspace; set currency (locked after pricing), time zone, measurement system, discoverability; manage members, roles and join requests; archive workspace.
8. **Privacy and account** — deactivate account: immediate access removal, 30-day grace, then anonymization of name and photo while history remains. Available in-app and through a public web link (Google Play requirement, kept for the future Android client).
9. **Help and about** — version, terms, privacy policy, feedback, offline rule explanation.

`userSettings` stores theme, display time zone, time format and notification preferences per user.

---

## 18. Data Model

### 18.1 Collections

| Path | Purpose |
|---|---|
| `users/{uid}` | Profile, `workspaceId`, `companyRole`, `status`, timestamps |
| `workspaces/{workspaceId}` | Name, logo, description, currency, time zone, units, discoverable, archived, counters |
| `workspaces/{workspaceId}/members/{uid}` | Workspace membership detail and role history pointer |
| `joinRequests/{requestId}` | Workspace, user, status, decision metadata |
| `projects/{projectId}` | Project fields, `memberIds[]`, `leadId`, progress, archived |
| `projects/{projectId}/members/{uid}` | `projectRole`, assignedBy, timestamps |
| `handoverRequests/{requestId}` | From/to user, status, expiry, decision metadata |
| `tasks/{taskId}` | Task fields, `parentTaskId`, `blockedBy[]`, `labelIds[]` |
| `tasks/{taskId}/comments/{commentId}` | Comment fields |
| `labels/{labelId}` | Project-scoped label |
| `bomItems/{itemId}` | BOM line (single collection) |
| `suppliers/{supplierId}` | Workspace supplier |
| `documents/{docId}` | Current content and version |
| `documents/{docId}/revisions/{revisionId}` | Immutable revisions |
| `externalLinks/{linkId}` | External resource |
| `notifications/{notificationId}` | Per-user notification, `expiresAt` |
| `userSettings/{uid}` | Preferences |
| `activityLogs/{logId}` | Audit and activity records |
| `sessions/{sessionId}` | Session tracking for sign-out-all |
| `counters/{counterId}` | Dashboard aggregates |

### 18.2 Common Fields

Every workspace-scoped record carries `workspaceId`, `createdBy`, `createdAt`, `updatedBy`, `updatedAt`. Project child records also carry `projectId`.

### 18.3 Denormalization

- `projects.memberIds[]` is maintained atomically by Cloud Functions alongside `projects/{id}/members`. Rules use the array; the subcollection is the detail view.
- `bomItems.totalCost` is stored for sorting and recalculated on every write.
- `projects.progress`, `workItemTotal`, `workItemDone` are maintained by the progress function.

### 18.4 Indexes

Required composite indexes (minimum):

- `tasks`: `projectId + status + deadline`, `projectId + assigneeId + status`, `projectId + labelIds (array) + deadline`, `projectId + deadline`, `assigneeId + status + deadline`.
- `activityLogs`: `projectId + createdAt desc`, `workspaceId + level + createdAt desc`.
- `notifications`: `userId + read + createdAt desc`, `userId + category + createdAt desc`.
- `bomItems`: `projectId + status + createdAt desc`.
- `documents`: `projectId + updatedAt desc`.
- `joinRequests`: `workspaceId + status + requestedAt`.
- `handoverRequests`: `projectId + status`.

Index creation is part of the deployment checklist.

### 18.5 Pagination

All lists are cursor-based: 25 items for notifications and activity, 50 for tasks and BOM, 20 for search results. No unbounded queries.

### 18.6 Limits

| Item | Limit |
|---|---|
| Workspace members | 200 |
| Projects per workspace | 500 |
| Tasks per project | 5,000 |
| Subtask depth | 1 |
| Comment length | 10,000 chars |
| Task description | 20,000 chars |
| Document revision | 200 KB |
| Profile image / logo | 2 MB upload, resized to 512 px |
| Labels per project | 50 |
| Active handovers per project | 1 |

### 18.7 Empty Production Database

No demo company, users, projects, tasks, BOMs or documentation in production. Demo seeding exists only in the `dev` project.

---

## 19. Security and Cloud Functions

### 19.1 Rules Posture

- `allow write: if false` on all business collections; writes only via Admin SDK in callables.
- Reads require `request.auth != null`, workspace match, and project membership where applicable.
- Rules helpers: `isSignedIn()`, `isMember(workspaceId)`, `isOwner(workspaceId)`, `hasProjectAccess(projectId)`.
- Lookup budget documented: ≤ 2 `get()` calls per read; ≤ 10 per single-document request; ≤ 20 per query.
- Field-level immutability for audit fields (`createdBy`, `createdAt`) and for `activityLogs`, `documents/*/revisions/*`.

### 19.2 Callable Catalogue

**Identity / workspace:** `createWorkspace`, `updateWorkspace`, `sendJoinRequest`, `withdrawJoinRequest`, `decideJoinRequest`, `changeCompanyRole`, `transferOwnership`, `leaveWorkspace`, `archiveWorkspace`, `revokeOtherSessions`, `requestAccountDeletion`.

**Projects:** `createProject`, `updateProject`, `changeProjectStatus`, `archiveProject`, `addProjectMember`, `removeProjectMember`, `changeProjectRole`, `proposeHandover`, `respondHandover`, `decideHandover`.

**Tasks:** `createTask`, `updateTask`, `changeTaskStatus`, `cancelTask`, `reopenTask`, `addSubtask`, `addDependency`, `removeDependency`, `createComment`, `editComment`, `createLabel`, `applyLabel`, `removeLabel`.

**Knowledge:** `upsertBomItem`, `upsertSupplier`, `archiveSupplier`, `saveDocument`, `restoreRevision`, `upsertExternalLink`.

**Notifications:** `markNotificationRead`, `markAllRead`, `hideReadNotifications`, `updateNotificationPreferences`.

### 19.3 Shared Callable Middleware

Every callable runs: App Check → auth → workspace match → permission check → input validation (Zod-equivalent schema) → rate limit → idempotency check → transaction → audit write → notification dispatch.

### 19.4 Rate Limits

| Action | Limit |
|---|---|
| Join request | 5 / user / day |
| Comment | 60 / user / hour |
| Task mutation | 300 / user / hour |
| Document save | 60 / user / hour |
| Any callable | 1,000 / user / hour |

### 19.5 Cloud Functions Triggers

- `onTaskWrite` → progress recalculation, parent completion checks, dashboard counters.
- `onProjectWrite` / `onMemberWrite` → counters, notification fan-out.
- `onCommentCreate` → mention and comment notifications.
- `scheduledDeadlineReminders` (hourly) → due-soon and overdue notifications in workspace time zones, idempotent.
- `scheduledNotificationTtl` → Firestore TTL policy on `expiresAt`.
- `monthlyActivityRollup` → dashboard aggregates.
- `onUserDelete` → anonymization after grace period.

### 19.6 Hardening

App Check enforced in staging and production; Crashlytics; CSP; HSTS; `rel="noopener noreferrer"` on external links; secrets in Secret Manager; audit field immutability; no PII in logs.

---

## 20. UX System

### 20.1 Design Language

- Dark-first: charcoal and near-black, subtle borders, off-white text, technical blue accent. A well-designed light mode.
- Semantic colors: green done/on track, amber pending/at risk, red blocked/overdue, blue active.
- Typography: Inter or equivalent professional sans-serif; tabular numerals for BOM and metrics.
- Avoid: cyberpunk or neon, gaming UI, cartoon graphics, heavy gradients and shadows, emoji as icons, flashy animation.

### 20.2 Design Tokens

Spacing scale 4/8/12/16/24/32/48; radii 6/10/14; elevation 3 levels; focus ring 2 px accent with 2 px offset; motion 120–180 ms, easing standard, honor `prefers-reduced-motion`.

### 20.3 Components

AppBar, LeftNav, CommandPalette, Breadcrumb, Button, IconButton, SearchBar, Table, KPI Card, StatusBadge, ProjectCard, TaskRow, TaskBoard, MemberRow, ActivityItem, NotificationItem, CommentItem, LabelChip, FilterChip, Avatar, ProgressIndicator, BottomSheet/Modal, Dialog, TabBar, Toast, EmptyState, ErrorState, SkeletonLoader, OfflineBanner.

### 20.4 Responsive Behaviour

| Breakpoint | Layout |
|---|---|
| ≥ 1280 px | Left nav expanded, 3-column content where useful |
| 960–1279 px | Left nav collapsed to icons, 2-column |
| 640–959 px | Top bar + drawer nav, single column |
| < 640 px | Single column, stacked tables become cards, sticky action bar |

Touch targets ≥ 44 px. Tables become card lists below 640 px.

### 20.5 Keyboard and Speed

- `Ctrl/Cmd + K` command palette: jump to project, task, doc, person, or run an action.
- `Ctrl/Cmd + S` save in editors.
- `G then P` projects, `G then T` my tasks.
- Every interactive element reachable by Tab with a visible focus ring.

### 20.6 Screen Inventory

| Area | Screens / routes |
|---|---|
| Auth | `/login`, `/register`, `/reset`, `/verify` |
| Workspace gate | `/onboarding` (create / join / directory) |
| Shell | `/w/:workspaceId/home`, `/projects`, `/tasks`, `/more` |
| Company | `/w/:id/company` (Owner) |
| Projects | `/w/:id/projects`, `/w/:id/p/:projectId/overview` |
| Project tabs | `.../tasks`, `.../bom`, `.../docs`, `.../docs/:docId`, `.../docs/:docId/history`, `.../links`, `.../team`, `.../activity`, `.../settings` |
| Tasks | `.../tasks/:taskId` (drawer or page) |
| Team | `/w/:id/team`, `/w/:id/team/:uid` |
| Notifications | `/w/:id/notifications` |
| Settings | `/settings/account`, `/appearance`, `/notifications`, `/units`, `/security`, `/workspace`, `/admin`, `/privacy`, `/about` |
| System | `/offline`, `/403`, `/404`, `/error` |

### 20.7 Empty State Copy (required for every list)

| List | Copy |
|---|---|
| Projects | "No projects yet. Create the first project to give your team a place to work." |
| Tasks | "No tasks match these filters. Clear filters or add a task." |
| BOM | "No parts yet. Add the first BOM line to start tracking what the build needs." |
| Documents | "No documents yet. Write the first spec, assembly note or test plan." |
| Links | "No links yet. Add datasheets, repositories or supplier pages." |
| Team | "No members yet. Approve a join request or invite your team." |
| Activity | "No activity yet. Changes will appear here as the team works." |
| Notifications | "You're all caught up." |
| Search | "No results for '…'. Try a shorter term or check another tab." |

### 20.8 Feedback

Every mutation shows a toast on success and an inline, human-readable error on failure. Never a raw error code alone.

---

## 21. Non-Functional Requirements

### 21.1 Performance

- LCP < 2.5 s on a mid-range laptop over 20 Mbps.
- Route transition < 300 ms for cached data.
- First page of any list < 800 ms p95.
- Callable p95 < 500 ms excluding cold start; cold start budget 2 s.
- Bundle: initial JS ≤ 300 KB gzipped; route-level code splitting.

### 21.2 Accessibility

- WCAG 2.1 AA: contrast, labels, keyboard, focus order, reduced motion.
- Screen-reader announcements for toasts and async errors.
- No color-only status encoding; badges include text.

### 21.3 Localization

- English in V1, all strings externalized.
- Layout ready for RTL; dates and numbers follow the browser locale.
- 12/24-hour and time-zone overrides respected everywhere.

### 21.4 Reliability and Observability

- Error tracking with source maps; callable error dashboards.
- Alert on callable error rate > 1% for 10 minutes.
- Firestore daily exports; restore drill before launch.
- Uptime target 99.5% monthly.

### 21.5 Security and Privacy

- Least-privilege rules; no PII in analytics.
- Anonymization preserves audit integrity.
- GDPR-style export of a user's profile on request (support-assisted in V1).

---

## 22. State Machines

### 22.1 Join Request

`PENDING → APPROVED | REJECTED | WITHDRAWN | EXPIRED`

### 22.2 Handover

`PROPOSED → ACCEPTED → PENDING_OWNER → APPROVED | REJECTED`; side exits `DECLINED`, `CANCELLED`, `EXPIRED`.

### 22.3 Project

Status: `PLANNING → ON TRACK → AT RISK ↔ BLOCKED → COMPLETED`; `archived` is an independent boolean.

### 22.4 Task

`TODO → IN PROGRESS → REVIEW → DONE`; any active state → `BLOCKED` or `CANCELLED`; `CANCELLED → TODO` (reopen, Lead/Owner); `DONE → IN PROGRESS` (reopen, Lead/Owner).

### 22.5 Workspace

`ACTIVE → ARCHIVED → CLOSED` (support-assisted, after grace); `ARCHIVED → ACTIVE`.

### 22.6 Account

`ACTIVE → DEACTIVATED (30-day grace) → ANONYMIZED`; `DEACTIVATED → ACTIVE` within grace.

---

## 23. Acceptance Criteria

### Auth and onboarding
1. **Given** a new visitor, **when** they register and verify, **then** they see the workspace gate, not a dashboard.
2. **Given** a user without a workspace, **when** they open the directory, **then** they see only name, logo and description of each workspace.
3. **Given** a pending request, **when** the user opens the join screen again, **then** they cannot submit a second request.

### Roles
4. **Given** a company Member, **when** the Owner adds them as Project Lead, **then** they gain Lead controls only inside that project.
5. **Given** a company Viewer, **when** a Lead tries to add them as Project Member, **then** the server clamps the role to Project Viewer and returns `ROLE_CEILING`.
6. **Given** the last Owner, **when** they try to step down or leave, **then** the action is blocked with `LAST_OWNER`.
7. **Given** a user with no project role, **when** they query tasks, **then** no task from that project is returned.

### Projects
8. **Given** a project with 3 leaf tasks and 1 done, **when** progress recalculates, **then** it equals 33%.
9. **Given** a parent with 2 subtasks and 1 cancelled, **when** progress recalculates, **then** only the 2 active subtasks count.
10. **Given** a start date after the deadline, **when** the user saves, **then** validation blocks the save.
11. **Given** an archived project, **when** the Owner opens it, **then** all controls are read-only and an Unarchive action is available.

### Handover
12. **Given** a proposed handover, **when** 72 hours pass without acceptance, **then** the request expires and nothing changes.
13. **Given** an accepted handover, **when** the Owner approves, **then** the old Lead becomes Project Member and the nominee becomes Project Lead in one transaction.

### Tasks
14. **Given** a task with an open blocker, **when** the user sets it DONE, **then** the action is rejected with `BLOCKED_BY_DEPENDENCY`.
15. **Given** a parent with an open subtask, **when** the user sets it DONE, **then** the action is rejected.
16. **Given** a cancelled task, **when** progress recalculates, **then** the task is excluded from both numerator and denominator.
17. **Given** a Project Member editing a task they neither created nor are assigned to, **when** they save, **then** the server returns `PERMISSION_DENIED`.
18. **Given** a Viewer, **when** they open the task drawer, **then** no edit, comment or status controls render.
19. **Given** a comment older than 15 minutes, **when** the author tries to edit, **then** the editor is locked.
20. **Given** a mention, **when** the user has no project access, **then** they cannot be selected and never receive a notification.

### BOM and docs
21. **Given** quantity 12 and unit price 4.50, **when** the line saves, **then** total cost is 54.00 in the workspace currency.
22. **Given** a priced BOM line exists, **when** the Owner opens settings, **then** currency is read-only.
23. **Given** a stale `baseVersion`, **when** a document saves, **then** the server returns 409 and no revision is created.
24. **Given** a restored revision, **when** it is saved, **then** a new revision is created and earlier revisions remain unchanged.

### Notifications
25. **Given** a user who has never granted push, **when** they enter a workspace for the first time, **then** the explanation sheet appears once and the browser prompt requires a button press.
26. **Given** push permission denied, **when** an event occurs, **then** the in-app center still shows it and a dismissible banner offers enable instructions.
27. **Given** a user removed from a project, **when** they open notifications, **then** notifications for that project are hidden.

### Offline
28. **Given** the browser is offline, **when** the user opens a task, **then** they can read it but Save and status controls are disabled.
29. **Given** the connection drops mid-form, **when** the user clicks Save, **then** the action is blocked, the text is preserved, and nothing is sent.
30. **Given** a reconnect after a failed attempt, **when** the user saves, **then** exactly one mutation is applied (idempotency).

### Activity and search
31. **Given** a Project Viewer, **when** they open Activity, **then** they see project events but no document revision content.
32. **Given** a project search, **when** the user types 2 characters, **then** results are limited to that project and their access.
33. **Given** a Lead (not Owner), **when** they open Home, **then** they see My Projects, never Company Overview.

### Settings and account
34. **Given** a deactivated account, **when** 30 days pass, **then** name and photo are anonymized and activity history remains as "Deleted user".
35. **Given** a workspace archive, **when** a Member opens any project, **then** every control is read-only.

---

## 24. Delivery Plan

| Milestone | Scope | Exit criteria |
|---|---|---|
| **M0 — Foundations** (week 1) | Firebase projects, App Check, CI/CD, design tokens, rules skeleton, callable middleware | Deploy pipeline works; auth shell loads |
| **M1 — Identity and org** (weeks 2–3) | Auth, onboarding, workspace create/join, company roles, ownership rules | Acceptance criteria 1–7 pass |
| **M2 — Projects** (weeks 4–5) | Projects, membership, handover, archive, progress | Criteria 8–13 pass |
| **M3 — Work** (weeks 6–8) | Tasks, subtasks, dependencies, labels, comments, mentions | Criteria 14–20 pass |
| **M4 — Knowledge** (weeks 9–10) | BOM, suppliers, documents and revisions, external links | Criteria 21–24 pass |
| **M5 — Awareness** (weeks 11–12) | Web push, notification center, search, activity, dashboards | Criteria 25–33 pass |
| **M6 — Hardening** (week 13) | Settings, accessibility, performance, security review, E2E, export/restore drill | Criteria 34–35 pass; beta sign-off |

**Team assumption:** 2 frontend, 2 backend/Firebase, 1 product designer, 0.5 QA. Adjust dates for actual staffing.

**V1 cut line:** if schedule slips, cut document tables, board view, command palette and workspace search before cutting permissions, audit, offline enforcement or handover.

---

## 25. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Firestore read cost from real-time listeners | Budget overrun | Listener scoping, aggregate counters, budget alerts, page-level listeners |
| Callable cold starts hurt first action | Perceived slowness | Min instances on critical callables, warm-up, optimistic skeletons (never optimistic writes) |
| Safari web push limitations | Notification gap | Detect, explain, in-app center fallback |
| Permission matrix complexity | Bugs and confusion | Single server-side permission module, table-driven tests, typed error codes |
| Progress recalculation storms | Write amplification | Debounced/queued recalculation per project, idempotent |
| Search expectations | "Search finds nothing" | Scope clearly in UI, prefix-only messaging, V2 external index |
| Scope creep toward uploads/inventory | Schedule | Enforce Section 1.2 non-goals in every review |

---

## Appendix A — Decision Log (D1–D17)

| ID | Decision | Implemented in |
|---|---|---|
| D1 | Object-level task permissions; Members edit/assign their own or assigned tasks | 7.4, 9 |
| D2 | `CANCELLED` task status; excluded from progress; satisfies blockers | 8.3, 9.2, 9.5 |
| D3 | Callable-only writes; no persistence; offline fails fast | 4.3, 15, 19 |
| D4 | One workspace per user in V1 | 5.2, 6, 18 |
| D5 | Project member add/remove/role-change lifecycle | 8.6 |
| D6 | Handover state machine with 72 h nominee window | 8.7, 22.2 |
| D7 | Archive is an Owner-only flag, not a status; statuses reduced | 8.2, 22.3 |
| D8 | Scoped search in V1; no global search | 13 |
| D9 | Explicit save + local draft + `baseVersion` conflict handling | 11 |
| D10 | Pagination everywhere; notification TTL; activity rollup | 12.5, 14.4, 18.5 |
| D11 | Workspace archive/closure/transfer; last Owner blocked | 6.4, 6.5, 7.7 |
| D12 | Project Members can comment | 7.4, 9.9 |
| D13 | Members apply existing labels; Lead creates labels | 9.8 |
| D14 | Members create/use suppliers; Lead/Owner edit/archive | 10.2 |
| D15 | At-risk = manual status only | 8.2, 16 |
| D16 | One Project Lead; Owner override is not a second Lead | 8.6 |
| D17 | Discovery visible only to workspace-less users; request limits; discoverable flag | 6.2, 19.4 |

---

## Appendix B — Glossary

| Term | Meaning |
|---|---|
| Company role | Workspace-wide role: Owner, Lead, Member, Viewer |
| Project role | Per-project role: Project Lead, Project Member, Project Viewer |
| Work item | Leaf task/subtask counted in progress |
| Major activity | Owner-visible company-level event |
| Callable | Firebase HTTPS Callable Cloud Function |
| Ceiling | Highest project role a company role may hold |
| Priced record | BOM line with unit price > 0, which locks currency |

---

## Appendix C — Deferred to V2

Native Android app; multi-workspace membership; global search with external index; email notifications; file uploads with virus scanning; inventory and purchasing; budgets; SSO/SAML; public API; co-leads; task watchers; recurring tasks; Gantt; time tracking; workspace-level labels; audit export.

---

*End of document.*
