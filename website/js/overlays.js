/* XY OS — notifications, command palette and the task drawer. */
"use strict";

/* ==========================================================================
   Notifications
   ========================================================================== */

function notifPanel() {
  const items = DB.notifications.filter((n) => !n.ownerOnly || isOwner());
  const unread = items.filter((n) => !n.read).length;
  const icons = { task: "checkSquare", mention: "message", join: "users", handover: "arrowRight", role: "shield", doc: "file", deadline: "clock", team: "users" };
  return `<div class="notif-backdrop" data-action="toggle-notifs"></div>
    <div class="notif-panel">
      <div class="notif-head"><b>Notifications</b><span class="ncount">${unread} unread</span><button data-action="mark-all-read">Mark all read</button></div>
      <div class="notif-list">
        ${items.length ? items.map((item) => `<div class="notif-item ${item.read ? "" : "unread"}" data-action="read-notif" data-notif="${item.id}" style="cursor:pointer">
          <div class="ni-icon">${icon(icons[item.icon] || "bell", 14)}</div>
          <div class="ni-main"><div class="ni-title">${esc(item.title)}</div><div class="ni-body">${esc(item.body)}</div><div class="ni-time">${relTime(item.at)}</div></div>
        </div>`).join("") : `<div class="notif-empty">No notifications for your role.</div>`}
      </div>
    </div>`;
}

/* ==========================================================================
   Command palette / scoped search
   ========================================================================== */

function paletteData() {
  const q = state.searchQuery.trim().toLowerCase();
  const match = (value) => !q || value.toLowerCase().includes(q);
  const groups = [];

  const commands = [
    { title: "Home", sub: "Workspace dashboard", href: "#/home", icon: "home", type: "Page" },
    { title: "Projects", sub: "All accessible projects", href: "#/projects", icon: "folder", type: "Page" },
    { title: "My tasks", sub: "Work assigned to you", href: "#/tasks", icon: "checkSquare", type: "Page" },
    { title: "Team", sub: "Workspace members", href: "#/team", icon: "users", type: "Page" },
    { title: "Settings", sub: "Profile and workspace", href: "#/settings", icon: "settings", type: "Page" }
  ].filter((cmd) => match(cmd.title) || match(cmd.sub));
  if (commands.length) groups.push({ label: "Go to", items: commands });

  const projects = accessibleProjects().filter((p) => !p.archived && (match(p.name) || match(p.code))).slice(0, 4);
  if (projects.length) groups.push({
    label: "Projects",
    items: projects.map((p) => ({ title: p.name, sub: p.code + " · " + STATUS_META[p.status][0], href: "#/project/" + p.id + "/overview", icon: "folder", type: "Project" }))
  });

  const ids = new Set(accessibleProjects().map((p) => p.id));
  const tasks = DB.tasks.filter((t) => ids.has(t.projectId) && t.status !== "CANCELLED" && match(t.title)).slice(0, 6);
  if (tasks.length) groups.push({
    label: "Tasks",
    items: tasks.map((t) => ({ title: t.title, sub: projectById(t.projectId).name + " · " + STATUS_META[t.status][0], href: "#/project/" + t.projectId + "/tasks/" + t.id, icon: "checkSquare", type: "Task" }))
  });

  const docs = DB.docs.filter((d) => ids.has(d.projectId) && match(d.title)).slice(0, 4);
  if (docs.length) groups.push({
    label: "Documentation",
    items: docs.map((d) => ({ title: d.title, sub: projectById(d.projectId).name + " · v" + d.version, href: "#/project/" + d.projectId + "/docs/" + d.id, icon: "file", type: "Doc" }))
  });

  let index = 0;
  groups.forEach((group) => group.items.forEach((item) => { item.index = index++; state.paletteItemCount = index; }));
  return groups;
}

function paletteResultsHTML() {
  const groups = paletteData();
  if (!groups.length) return `<div class="palette-empty">No results for “${esc(state.searchQuery)}”. Search is limited to projects you can access.</div>`;
  let index = 0;
  const html = groups.map((group) => `<div class="palette-group-label">${group.label}</div>${group.items.map((item) => {
    const selected = index === state.paletteIndex;
    index++;
    return `<a class="palette-item ${selected ? "sel" : ""}" href="${item.href}" data-action="palette-go" data-href="${item.href}" data-index="${item.index}">
      <span class="pi-icon">${icon(item.icon, 14)}</span>
      <span class="pi-main"><span class="pi-title">${esc(item.title)}</span><span class="pi-sub">${esc(item.sub)}</span></span>
      <span class="pi-type">${item.type}</span>
    </a>`;
  }).join("")}`).join("");
  state.paletteItemCount = index;
  return html;
}

function palette() {
  state.paletteItemCount = 0;
  return `<div class="palette-overlay" data-action="close-search">
    <div class="palette" data-stop="1" role="dialog" aria-modal="true" aria-label="Search">
      <div class="palette-input-wrap">${icon("search", 17)}<input class="palette-input" id="palette-input" placeholder="Search projects, tasks, documentation…" value="${esc(state.searchQuery)}" autocomplete="off" /><span class="kbd">Esc</span></div>
      <div class="palette-results" id="palette-results">${paletteResultsHTML()}</div>
      <div class="palette-foot"><span class="k">${icon("arrowLeft", 10)}${icon("arrowRight", 10)} navigate</span><span class="k"><span class="kbd">Enter</span> open</span><span class="k"><span class="kbd">Esc</span> close</span></div>
    </div>
  </div>`;
}

function refreshPalette() {
  const box = document.getElementById("palette-results");
  if (box) box.innerHTML = paletteResultsHTML();
  const input = document.getElementById("palette-input");
  if (input) { input.focus(); const len = input.value.length; input.setSelectionRange(len, len); }
}

/* ==========================================================================
   Task drawer
   ========================================================================== */

function drawerStatusSelect(task, editable) {
  return `<select class="select" style="height:32px;width:150px;font-size:11.5px" data-task-status="${task.id}" ${editable ? "" : "disabled"}>
    ${["TODO", "IN PROGRESS", "BLOCKED", "REVIEW", "DONE", "CANCELLED"].map((status) => `<option value="${status}" ${task.status === status ? "selected" : ""}>${STATUS_META[status][0]}</option>`).join("")}
  </select>`;
}

function taskDrawer(project, task) {
  if (!task || task.projectId !== project.id) return "";
  const assignee = userById(task.assignee);
  const creator = userById(task.createdBy);
  const editable = canEditTask(task) && !state.offline;
  const blockers = (task.blockedBy || []).map(taskById).filter(Boolean);
  const kids = childTasks(task.id);
  const comments = DB.comments[task.id] || [];
  const parent = task.parentId ? taskById(task.parentId) : null;
  const canComment = can("comment", project.id) && !state.offline;

  return `<div class="overlay" data-action="close-task"></div>
    <aside class="drawer" role="dialog" aria-modal="true" aria-label="Task detail">
      <div class="drawer-head">
        <div class="dh-main">
          <div class="drawer-kicker"><span class="mono">${task.id.toUpperCase()}</span><span>·</span><a href="#/project/${project.id}/overview" style="color:var(--accent-2)">${esc(project.name)}</a></div>
          <div class="drawer-title">${esc(task.title)}</div>
          <div class="flex items-center gap-6" style="margin-top:9px;flex-wrap:wrap">${badge(task.status)}<span class="priority ${task.priority}">${task.priority}</span>${parent ? `<span class="label-chip">${icon("layers", 10)} ${esc(parent.title)}</span>` : ""}</div>
        </div>
        <button class="icon-btn" data-action="close-task" aria-label="Close">${icon("x", 17)}</button>
      </div>
      <div class="drawer-body">
        <div class="drawer-section">
          <div class="flex items-center gap-8" style="justify-content:space-between">
            <h4 style="margin:0">Description</h4>
            ${editable ? `<button class="btn btn-ghost btn-sm" data-action="open-modal" data-modal="task-edit" data-task="${task.id}">${icon("edit", 12)} Edit task</button>` : ""}
          </div>
          <div class="drawer-desc" style="margin-top:8px">${esc(task.description || "No description yet.")}</div>
        </div>

        <div class="drawer-section">
          <div class="drawer-grid">
            <div class="dg"><label>Status</label><div class="dg-val">${drawerStatusSelect(task, editable)}</div></div>
            <div class="dg"><label>Assignee</label><div class="dg-val">${assignee ? avatar(assignee, "sm") + " " + esc(assignee.name) : "Unassigned"}</div></div>
            <div class="dg"><label>Due date</label><div class="dg-val" style="${isOverdue(task) ? "color:var(--red)" : ""}">${icon("calendar", 13)} ${fmtDate(task.due)}${isOverdue(task) ? " · overdue" : ""}</div></div>
            <div class="dg"><label>Priority</label><div class="dg-val"><span class="priority ${task.priority}">${task.priority}</span></div></div>
            <div class="dg"><label>Created by</label><div class="dg-val">${creator ? avatar(creator, "sm") + " " + esc(creator.name) : "—"}</div></div>
            <div class="dg"><label>Last updated</label><div class="dg-val">${fmtShort(task.updatedAt)}</div></div>
          </div>
          ${(task.labels || []).length ? `<div class="flex gap-6" style="margin-top:12px;flex-wrap:wrap">${task.labels.map((id) => { const l = labelById(id); return l ? `<span class="label-chip"><i style="background:${l.color}"></i>${esc(l.name)}</span>` : ""; }).join("")}</div>` : ""}
        </div>

        ${blockers.length ? `<div class="drawer-section">
          <h4>Blocked by</h4>
          ${blockers.map((blocker) => `<a class="blocker" href="#/project/${blocker.projectId}/tasks/${blocker.id}" style="text-decoration:none">${icon(blocker.status === "DONE" ? "check" : "alert", 14)}
            <span style="flex:1"><b style="color:var(--text);font-weight:600">${esc(blocker.title)}</b><br><span style="font-size:10px;color:var(--text-3)">${STATUS_META[blocker.status][0]} · ${esc(userById(blocker.assignee) ? userById(blocker.assignee).name : "Unassigned")}</span></span>
            ${icon("chevronRight", 12)}</a>`).join("")}
        </div>` : ""}

        ${kids.length ? `<div class="drawer-section">
          <h4>Subtasks <span style="color:var(--text-3);font-weight:500;text-transform:none;letter-spacing:0">${kids.filter((k) => k.status === "DONE").length}/${kids.length}</span></h4>
          <div class="subtasks">
            ${kids.map((kid) => `<div class="subtask ${kid.status === "DONE" ? "done" : ""}" data-action="toggle-subtask" data-task="${kid.id}" style="cursor:${editable ? "pointer" : "default"}">
              <span class="st-check">${icon("check", 10)}</span>
              <span>${esc(kid.title)}</span>
              <span class="st-due ${isOverdue(kid) ? "overdue" : ""}">${fmtShort(kid.due)}</span>
            </div>`).join("")}
          </div>
        </div>` : ""}

        <div class="drawer-section">
          <h4>Comments <span style="color:var(--text-3);font-weight:500;text-transform:none;letter-spacing:0">${comments.length}</span></h4>
          <div class="comments">
            ${comments.length ? comments.map((comment) => {
              const author = userById(comment.authorId);
              return `<div class="comment">${avatar(author, "sm")}<div class="c-body"><div class="c-head"><b>${esc(author ? author.name : "Someone")}</b><time>${relTime(comment.at)}</time></div><div class="c-text">${esc(comment.text)}</div></div></div>`;
            }).join("") : `<p style="font-size:11.5px;color:var(--text-3)">No comments yet. Start the discussion below.</p>`}
          </div>
          ${canComment ? `<form class="composer" data-form="comment" data-task="${task.id}">
            ${avatar(me(), "sm")}
            <textarea name="text" placeholder="Write a comment… Use @ to mention a teammate" aria-label="Comment"></textarea>
            <div class="composer-actions"><button class="btn btn-sm btn-primary" type="submit">Comment</button></div>
          </form>` : state.offline ? `<div class="demo-hint" style="margin-top:12px">${icon("wifiOff", 12)} Comments are disabled while offline.</div>` : `<div class="demo-hint" style="margin-top:12px">${icon("eye", 12)} Your role can view but not comment on this task.</div>`}
        </div>
      </div>
    </aside>`;
}
