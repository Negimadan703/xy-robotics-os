/* XY OS — core: state, helpers, icons, shell. */
"use strict";

const DB = window.DB;
const app = document.getElementById("app");
const overlayRoot = document.getElementById("overlay-root");
const toastRoot = document.getElementById("toast-root");

const TODAY = "2026-12-11";
const ROLE_USER = { owner: "u1", lead: "u2", member: "u3", viewer: "u4" };
const ROLE_LABEL = { owner: "Owner", lead: "Lead", member: "Member", viewer: "Viewer" };
const COMPANY_LABEL = { OWNER: "Owner", LEAD: "Lead", MEMBER: "Member", VIEWER: "Viewer" };
const PROLE_LABEL = {
  PROJECT_LEAD: "Project Lead",
  PROJECT_MEMBER: "Project Member",
  PROJECT_VIEWER: "Project Viewer",
  OWNER: "Owner override"
};
const TASK_ORDER = ["TODO", "IN PROGRESS", "REVIEW", "BLOCKED", "DONE", "CANCELLED"];

const STATUS_META = {
  "ON TRACK": ["On track", "green"],
  "AT RISK": ["At risk", "amber"],
  BLOCKED: ["Blocked", "red"],
  COMPLETED: ["Completed", "blue"],
  PLANNING: ["Planning", "slate"],
  TODO: ["To do", "slate"],
  "IN PROGRESS": ["In progress", "blue"],
  REVIEW: ["Review", "amber"],
  DONE: ["Done", "green"],
  CANCELLED: ["Cancelled", "slate"],
  NEEDED: ["Needed", "amber"],
  ORDERED: ["Ordered", "blue"],
  RECEIVED: ["Received", "green"]
};

const PERMS = {
  PROJECT_LEAD: new Set(["view", "editProject", "archive", "manageMembers", "createTask", "editAnyTask", "comment", "createLabel", "editBom", "editDocs", "editLinks", "handover"]),
  PROJECT_MEMBER: new Set(["view", "createTask", "editOwnTask", "comment", "editBom", "editDocs", "editLinks", "applyLabel"]),
  PROJECT_VIEWER: new Set(["view"])
};

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkSquare: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.35-4.35"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  alert: '<path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3l-8-14a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8M8 9h2"/>',
  package: '<path d="m21 8-9-5-9 5v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  arrowLeft: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  zap: '<path d="M13 2 3 14h7l-1 8 10-12h-7z"/>',
  layers: '<path d="m12 2 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
  code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
  archive: '<rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M10 12h4"/>',
  wifiOff: '<path d="m2 2 20 20"/><path d="M8.5 8.5a11 11 0 0 1 12 1.5M5 12.5a11 11 0 0 1 3-1.8M2 8.8A16 16 0 0 1 4.5 7"/><path d="M12 20h.01"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13l3.5 7v7a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-7z"/>',
  external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14 21 3"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'
};

const store = {
  get(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (error) {
      return fallback;
    }
  },
  set(key, value) {
    try { localStorage.setItem(key, value); } catch (error) { /* ignore */ }
  }
};

const savedRole = store.get("xy.role", "owner");
const savedTheme = store.get("xy.theme", "dark");

const state = {
  role: ROLE_LABEL[savedRole] ? savedRole : "owner",
  theme: ["dark", "light", "system"].includes(savedTheme) ? savedTheme : "dark",
  offline: false,
  navOpen: false,
  notifOpen: false,
  projectFilter: "All",
  taskFilter: "All",
  assigneeFilter: "all",
  activityFilter: "All",
  searchOpen: false,
  searchQuery: "",
  modal: null,
  editingDoc: null,
  docDraft: "",
  pendingJoin: { userId: "u7", at: "2026-12-10T08:20:00" },
  members: DB.users.filter((u) => u.id !== "u7").map((u) => u.id),
  signedIn: store.get("xy.session", "0") === "1",
  authError: "",
  paletteIndex: 0,
  handoverPending: { projectId: "p3", fromId: "u3", toId: "u2", at: "2026-12-10T12:00:00" }
};

function icon(name, size = 18) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
}

function esc(value) {
  return String(value === null || value === undefined ? "" : value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

function userById(id) { return DB.users.find((u) => u.id === id); }
function projectById(id) { return DB.projects.find((p) => p.id === id); }
function taskById(id) { return DB.tasks.find((t) => t.id === id); }
function supplierById(id) { return DB.suppliers.find((s) => s.id === id); }
function docById(id) { return DB.docs.find((d) => d.id === id); }
function labelById(id) { return DB.labels.find((l) => l.id === id); }

function me() { return userById(ROLE_USER[state.role]); }

function isOwner() { return me().role === "OWNER"; }

function projectRole(projectId) {
  if (!projectId) return null;
  if (me().role === "OWNER") return "PROJECT_LEAD";
  const membership = DB.projectMembers.find((m) => m.projectId === projectId && m.userId === me().id);
  return membership ? membership.role : null;
}

function accessibleProjects() {
  if (me().role === "OWNER") return DB.projects.slice();
  return DB.projects.filter((p) => DB.projectMembers.some((m) => m.projectId === p.id && m.userId === me().id));
}

function can(action, projectId) {
  if (action !== "view" && (state.offline || DB.workspace.archived)) return false;
  const project = projectId ? projectById(projectId) : null;
  if (project && project.archived && action !== "view") return false;
  const role = projectRole(projectId);
  return Boolean(role && PERMS[role] && PERMS[role].has(action));
}

function canEditTask(task) {
  if (!can("view", task.projectId)) return false;
  if (can("editAnyTask", task.projectId)) return true;
  return can("editOwnTask", task.projectId) && (task.assignee === me().id || task.createdBy === me().id);
}

function openBlockers(task) {
  const byId = new Map(DB.tasks.map((t) => [t.id, t]));
  return (task.blockedBy || [])
    .map((id) => byId.get(id))
    .filter((t) => t && t.status !== "DONE" && t.status !== "CANCELLED");
}

function childTasks(taskId) { return DB.tasks.filter((t) => t.parentId === taskId); }

function progress(projectId) {
  const tasks = DB.tasks.filter((t) => t.projectId === projectId);
  const parents = new Set(tasks.filter((t) => t.parentId).map((t) => t.parentId));
  const leaves = tasks.filter((t) => !parents.has(t.id) && t.status !== "CANCELLED");
  if (!leaves.length) return null;
  return Math.round((leaves.filter((t) => t.status === "DONE").length / leaves.length) * 100);
}

function workItems(projectId) {
  const tasks = DB.tasks.filter((t) => t.projectId === projectId);
  const parents = new Set(tasks.filter((t) => t.parentId).map((t) => t.parentId));
  const leaves = tasks.filter((t) => !parents.has(t.id) && t.status !== "CANCELLED");
  return { total: leaves.length, done: leaves.filter((t) => t.status === "DONE").length };
}

function bomTotal(projectId) {
  return DB.bom.filter((b) => b.projectId === projectId).reduce((sum, b) => sum + b.qty * b.price, 0);
}

function fmtDate(iso) {
  if (!iso) return "—";
  const date = new Date(iso.length === 10 ? iso + "T12:00:00" : iso);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function fmtShort(iso) {
  if (!iso) return "—";
  const date = new Date(iso.length === 10 ? iso + "T12:00:00" : iso);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function fmtMoney(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency: DB.workspace.currency, maximumFractionDigits: 2
  }).format(value);
}

function relTime(iso) {
  const diff = new Date(DB.now) - new Date(iso);
  if (diff < 0) return "just now";
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return minutes + "m ago";
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + "h ago";
  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 7) return days + "d ago";
  return fmtDate(iso);
}

function isOverdue(task) {
  return task.status !== "DONE" && task.status !== "CANCELLED" && task.due < TODAY;
}

function toneForStatus(status) {
  if (status === "ON TRACK") return "green";
  if (status === "AT RISK") return "amber";
  if (status === "BLOCKED") return "red";
  if (status === "COMPLETED") return "blue";
  return "";
}

function badge(status) {
  const meta = STATUS_META[status] || [status, "slate"];
  return `<span class="badge ${meta[1]}"><i></i>${meta[0]}</span>`;
}

function roleBadge(role) {
  const tone = role === "OWNER" ? "blue" : role === "LEAD" ? "amber" : role === "VIEWER" ? "outline" : "slate";
  return `<span class="badge ${tone}"><i></i>${COMPANY_LABEL[role] || role}</span>`;
}

function avatar(user, size = "") {
  if (!user) return "";
  return `<span class="avatar ${size}" style="background:${user.color}" title="${esc(user.name)}">${esc(user.initials)}</span>`;
}

function avatarStack(ids, max = 4) {
  const shown = ids.slice(0, max).map((id) => avatar(userById(id), "sm")).join("");
  const extra = ids.length > max
    ? `<span class="avatar sm" style="background:var(--panel-3);color:var(--text-3);border-color:var(--panel)">+${ids.length - max}</span>`
    : "";
  return `<div class="avatar-stack">${shown}${extra}</div>`;
}

function progressBar(percent, tone = "") {
  const value = percent === null ? 0 : percent;
  return `<div class="progress ${tone}"><div class="bar"><i style="width:${value}%"></i></div><span>${percent === null ? "—" : percent + "%"}</span></div>`;
}

function taskTick(task) {
  if (task.status === "DONE") return `<span class="tick done">${icon("check", 10)}</span>`;
  if (task.status === "IN PROGRESS") return `<span class="tick progress"></span>`;
  if (task.status === "BLOCKED") return `<span class="tick blocked">${icon("alert", 9)}</span>`;
  if (task.status === "CANCELLED") return `<span class="tick cancelled">${icon("x", 9)}</span>`;
  return `<span class="tick"></span>`;
}

function taskRow(task, options = {}) {
  const project = projectById(task.projectId);
  const assignee = userById(task.assignee);
  const blockers = openBlockers(task).length;
  const labels = (task.labels || []).map((id) => {
    const label = labelById(id);
    return label ? `<span class="label-chip"><i style="background:${label.color}"></i>${esc(label.name)}</span>` : "";
  }).join("");
  if (options.compact) {
    return `<a class="task-row compact ${task.status === "DONE" ? "is-done" : ""} ${task.status === "CANCELLED" ? "is-cancelled" : ""}" href="#/project/${task.projectId}/tasks/${task.id}">
      ${taskTick(task)}
      <div class="task-main">
        <div class="task-title">${esc(task.title)}</div>
        <div class="task-meta">
          ${labels}
          <span class="priority ${task.priority}">${task.priority}</span>
          ${blockers ? `<span class="tm blocked">${icon("alert", 10)} Blocked</span>` : ""}
        </div>
      </div>
      ${assignee ? avatar(assignee, "sm") : ""}
      <div class="task-due ${isOverdue(task) ? "overdue" : ""}">${fmtShort(task.due)}</div>
    </a>`;
  }
  return `<a class="task-row ${task.status === "DONE" ? "is-done" : ""} ${task.status === "CANCELLED" ? "is-cancelled" : ""}" href="#/project/${task.projectId}/tasks/${task.id}">
    ${taskTick(task)}
    <div class="task-main">
      <div class="task-title">${esc(task.title)}</div>
      <div class="task-meta">
        <span class="tm mono">${task.id.toUpperCase()}</span>
        ${options.showProject ? `<span class="tm">${esc(project.name)}</span>` : ""}
        ${labels}
        ${blockers ? `<span class="tm blocked">${icon("alert", 10)} Blocked by ${blockers}</span>` : ""}
        ${options.extra || ""}
        ${task.status === "CANCELLED" ? `<span class="tm">Excluded from progress</span>` : ""}
      </div>
    </div>
    <div class="task-assignee">${assignee ? avatar(assignee, "sm") : ""}<span>${assignee ? esc(assignee.name) : "Unassigned"}</span></div>
    <div class="task-due ${isOverdue(task) ? "overdue" : ""}">${icon("calendar", 11)}${fmtShort(task.due)}</div>
    <div class="task-prio"><span class="priority ${task.priority}">${task.priority}</span></div>
  </a>`;
}

function projectCard(project) {
  const percent = progress(project.id);
  const tone = toneForStatus(project.status);
  return `<a class="project-card" href="#/project/${project.id}/overview">
    <div class="pc-top">${badge(project.status)}<span class="pc-code">${project.code}</span></div>
    <div class="pc-title">${esc(project.name)}</div>
    <div class="pc-desc">${esc(project.description)}</div>
    <div class="progress ${tone}"><div class="bar"><i style="width:${percent === null ? 0 : percent}%"></i></div><span>${percent === null ? "—" : percent + "%"}</span></div>
    <div class="pc-foot">
      ${avatarStack(project.memberIds)}
      <span class="pc-due">${icon("calendar", 11)} ${fmtShort(project.deadline)}</span>
    </div>
  </a>`;
}

function activityItem(entry) {
  const actor = userById(entry.actorId);
  const icons = { task: "checkSquare", bom: "package", doc: "file", team: "users", project: "layers" };
  return `<div class="tl-item">
    <div class="tl-icon ${entry.type}">${icon(icons[entry.type] || "activity", 14)}</div>
    <div class="tl-body">
      <div class="tl-text"><b>${actor ? esc(actor.name) : "Someone"}</b> ${entry.text}</div>
      <div class="tl-time">${relTime(entry.at)}${entry.major ? ' · <span style="color:var(--accent-2)">Major</span>' : ""}</div>
    </div>
  </div>`;
}

function emptyState(iconName, title, text, action = "") {
  return `<div class="empty">
    <div class="e-icon">${icon(iconName, 20)}</div>
    <h3>${esc(title)}</h3>
    <p>${esc(text)}</p>
    ${action}
  </div>`;
}

function pageHead(eyebrow, title, sub, actions = "") {
  return `<div class="page-head">
    <div>
      <div class="eyebrow">${esc(eyebrow)}</div>
      <h1 class="page-title">${esc(title)}</h1>
      ${sub ? `<p class="page-sub">${sub}</p>` : ""}
    </div>
    ${actions ? `<div class="page-actions">${actions}</div>` : ""}
  </div>`;
}

function kpi(label, value, foot, iconName) {
  return `<div class="kpi">
    <div class="kpi-top"><span class="kpi-label">${label}</span><span class="kpi-icon">${icon(iconName, 14)}</span></div>
    <div class="kpi-value">${value}</div>
    <div class="kpi-foot">${foot}</div>
  </div>`;
}

function unreadCount() {
  return DB.notifications.filter((n) => !n.read && (!n.ownerOnly || isOwner())).length;
}

function navItem(id, label, iconName, active, count = 0) {
  return `<a class="nav-item ${active ? "active" : ""}" href="#/${id}">
    ${icon(iconName, 18)}<span class="label">${label}</span>
    ${count ? `<span class="nav-badge">${count}</span>` : ""}
  </a>`;
}

function sidebar(route) {
  const myOpen = DB.tasks.filter((t) => t.assignee === me().id && !["DONE", "CANCELLED"].includes(t.status)).length;
  const pending = isOwner() && state.pendingJoin ? 1 : 0;
  const projectsActive = route.name === "projects" || route.name === "project";
  return `<aside class="sidebar" aria-label="Primary">
    <div class="brand">
      <div class="brand-mark">XY</div>
      <div class="brand-text"><strong>XY OS</strong><span>Robotics operating system</span></div>
    </div>
    <div class="workspace-pill" title="Workspace">
      <div class="ws-avatar">${DB.workspace.initials}</div>
      <div class="ws-meta"><b>${DB.workspace.name}</b><small>${DB.workspace.plan} plan</small></div>
      ${icon("chevronDown", 13)}
    </div>
    <nav class="nav">
      <div class="nav-label">Workspace</div>
      ${navItem("home", "Home", "home", route.name === "home")}
      ${navItem("projects", "Projects", "folder", projectsActive)}
      ${navItem("tasks", "My tasks", "checkSquare", route.name === "tasks", myOpen)}
      ${navItem("team", "Team", "users", route.name === "team", pending)}
      <div class="nav-label">Account</div>
      ${navItem("settings", "Settings", "settings", route.name === "settings")}
    </nav>
    <div class="sidebar-foot">
      <div class="demo-box">
        <div class="demo-label">View as <span class="demo-tag">Demo</span></div>
        <div class="role-grid">
          ${Object.keys(ROLE_LABEL).map((key) => `<button class="role-btn ${state.role === key ? "active" : ""}" data-action="set-role" data-role="${key}"><i></i>${ROLE_LABEL[key]}</button>`).join("")}
        </div>
      </div>
      <a class="user-card" href="#/settings" title="Settings">
        ${avatar(me())}
        <div class="uc-meta"><b>${esc(me().name)}</b><small>${esc(me().title)}</small></div>
        ${icon("settings", 15)}
      </a>
    </div>
  </aside>`;
}

function breadcrumb(route) {
  const ws = `<a href="#/home">${esc(DB.workspace.name)}</a>`;
  const sep = '<span class="sep">/</span>';
  if (route.name === "home") return `<div class="breadcrumb">${ws}${sep}<span class="current">Home</span></div>`;
  if (route.name === "projects") return `<div class="breadcrumb">${ws}${sep}<span class="current">Projects</span></div>`;
  if (route.name === "tasks") return `<div class="breadcrumb">${ws}${sep}<span class="current">My tasks</span></div>`;
  if (route.name === "team") return `<div class="breadcrumb">${ws}${sep}<span class="current">Team</span></div>`;
  if (route.name === "settings") return `<div class="breadcrumb">${ws}${sep}<span class="current">Settings</span></div>`;
  if (route.name === "project") {
    const project = projectById(route.parts[1]);
    const tab = route.parts[2] || "overview";
    const labels = { overview: "Overview", tasks: "Tasks", bom: "BOM", docs: "Documentation", team: "Team", activity: "Activity" };
    return `<div class="breadcrumb">${ws}${sep}<a href="#/projects">Projects</a>${sep}<a href="#/project/${project ? project.id : ""}/overview">${esc(project ? project.name : "Project")}</a>${sep}<span class="current">${labels[tab] || "Overview"}</span></div>`;
  }
  return `<div class="breadcrumb">${ws}${sep}<span class="current">Home</span></div>`;
}

function topbar(route) {
  const dark = resolvedTheme() === "dark";
  return `<header class="topbar">
    <div class="topbar-left">
      <button class="icon-btn menu-btn" data-action="toggle-nav" aria-label="Open navigation">${icon("menu", 18)}</button>
      ${breadcrumb(route)}
    </div>
    <div class="topbar-right">
      <label class="role-demo" title="Demo role switcher"><span class="rd-label">View as</span><span class="rd-eye">${icon("eye", 13)}</span>
        <select data-role-switch aria-label="View as role">
          ${Object.keys(ROLE_LABEL).map((key) => `<option value="${key}" ${state.role === key ? "selected" : ""}>${ROLE_LABEL[key]}</option>`).join("")}
        </select>
      </label>
      <button class="search-trigger" data-action="open-search" aria-label="Search">${icon("search", 15)}<span>Search</span><span class="kbd">Ctrl K</span></button>
      <button class="conn-pill ${state.offline ? "offline" : ""}" data-action="toggle-offline" title="Simulate the offline rule"><i></i><span>${state.offline ? "Offline" : "Online"}</span></button>
      <button class="icon-btn" data-action="toggle-theme" title="Toggle theme" aria-label="Toggle theme">${icon(dark ? "sun" : "moon", 17)}</button>
      <div class="notif-wrap">
        <button class="icon-btn" data-action="toggle-notifs" title="Notifications" aria-label="Notifications">${icon("bell", 17)}${unreadCount() ? '<i class="unread"></i>' : ""}</button>
      </div>
      <a href="#/settings" title="${esc(me().name)}">${avatar(me())}</a>
    </div>
  </header>`;
}

function shell(route, content) {
  return `<div class="shell ${state.navOpen ? "nav-open" : ""}">
    <div class="nav-scrim" data-action="close-nav"></div>
    ${sidebar(route)}
    <div class="main">
      ${topbar(route)}
      ${DB.workspace.archived ? `<div class="offline-banner" style="background:var(--amber-weak);border-color:rgba(245,158,11,.3);color:var(--amber)">${icon("archive", 16)}<b>Workspace archived.</b><span class="ob-sub">All data is read-only. The Owner can restore the workspace in Settings.</span></div>` : ""}
      ${state.offline ? `<div class="offline-banner">${icon("wifiOff", 16)}<b>You are offline.</b><span class="ob-sub">Edits are not accepted. Reconnect to make changes.</span></div>` : ""}
      <main class="content">${content}</main>
    </div>
    ${state.notifOpen ? notifPanel() : ""}
  </div>`;
}

function resolvedTheme() {
  if (state.theme !== "system") return state.theme;
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme() {
  document.documentElement.dataset.theme = resolvedTheme();
}

function toast(message, type = "info") {
  const el = document.createElement("div");
  el.className = "toast " + type;
  const glyph = type === "error" ? "alert" : type === "success" ? "check" : "bell";
  el.innerHTML = `${icon(glyph, 16)}<span>${esc(message)}</span>`;
  toastRoot.appendChild(el);
  window.setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateY(6px)";
    el.style.transition = "opacity .18s, transform .18s";
    window.setTimeout(() => el.remove(), 200);
  }, 3200);
}

function guard() {
  if (DB.workspace.archived) {
    toast("This workspace is archived and read-only.", "error");
    return false;
  }
  if (state.offline) {
    toast("You are offline. Edits are not accepted.", "error");
    return false;
  }
  return true;
}

function logActivity(projectId, type, text, major = false) {
  DB.activity.unshift({
    id: "a" + Date.now(),
    projectId,
    actorId: me().id,
    type,
    text,
    at: new Date().toISOString(),
    major
  });
}

function openModal(type, projectId = null) {
  state.modal = { type, projectId };
  render(true);
}

function closeModal() {
  state.modal = null;
  render(true);
}
