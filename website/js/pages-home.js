/* XY OS — account, dashboard, portfolio and workspace pages. */
"use strict";

/* ==========================================================================
   Login
   ========================================================================== */

function pageLogin() {
  return `<div class="login">
    <div class="login-art">
      <div class="login-brand">
        <div class="brand-mark">XY</div>
        <div class="brand-text"><strong>XY OS</strong><span>Robotics operating system</span></div>
      </div>
      <h1 class="login-headline">The operating system for <span>hardware teams.</span></h1>
      <p class="login-copy">Projects, tasks, bills of materials and engineering documentation in one workspace — with permissions that match how your team actually works.</p>
      <div class="login-points">
        <div class="lp">${icon("check", 15)} Role-aware access from workspace down to a single task</div>
        <div class="lp">${icon("check", 15)} Live BOM cost roll-up and supplier tracking</div>
        <div class="lp">${icon("check", 15)} Versioned documentation with restore history</div>
      </div>
      <div class="login-stats">
        <div class="ls"><b>6</b><span>Active projects</span></div>
        <div class="ls"><b>41</b><span>Work items</span></div>
        <div class="ls"><b>7</b><span>Engineers</span></div>
      </div>
    </div>
    <div class="login-form-wrap">
      <div class="login-card">
        <h1>Sign in to ${esc(DB.workspace.name)}</h1>
        <p class="lc-sub">Use your work account to continue to the workspace.</p>
        <form data-form="login" novalidate>
          <div class="form-row">
            <label for="login-email">Work email</label>
            <input class="input" id="login-email" name="email" type="email" value="aria.chen@vega.example" autocomplete="username" />
          </div>
          <div class="form-row">
            <label for="login-password">Password</label>
            <input class="input" id="login-password" name="password" type="password" value="xyos-demo" autocomplete="current-password" />
          </div>
          ${state.authError ? `<p style="color:var(--red);font-size:11.5px;margin:-4px 0 12px">${esc(state.authError)}</p>` : ""}
          <button class="btn btn-primary" type="submit" style="margin-top:6px">Sign in</button>
        </form>
        <div class="login-divider">or</div>
        <button class="btn" style="width:100%;height:40px" data-action="sso">Continue with SSO</button>
        <p class="login-note">Demo environment · no credentials are sent anywhere.</p>
        <div class="demo-hint"><b>Demo:</b> sign in with any values, then use the role switcher in the sidebar or top bar to see Owner, Lead, Member and Viewer permissions.</div>
      </div>
    </div>
  </div>`;
}

/* ==========================================================================
   Home
   ========================================================================== */

function homeKpis(projects, open, overdue, blocked) {
  const onTrack = projects.filter((p) => p.status === "ON TRACK").length;
  const mine = open.filter((t) => t.assignee === me().id).length;
  const value = accessibleProjects().reduce((sum, p) => sum + bomTotal(p.id), 0);
  if (state.role === "viewer") {
    return `<div class="kpi-grid">
      ${kpi("Readable projects", String(projects.length), `<span class="muted">Read-only workspace access</span>`, "folder")}
      ${kpi("Open work items", String(open.length), `<span class="muted">Across shared projects</span>`, "checkSquare")}
      ${kpi("Blocked items", String(blocked.length), `<span class="muted">Visible to the team</span>`, "alert")}
      ${kpi("Approved BOM value", fmtMoney(value), `<span class="muted">Read-only cost view</span>`, "package")}
    </div>`;
  }
  return `<div class="kpi-grid">
    ${kpi("Active projects", String(projects.length), `<span class="trend up">${onTrack} on track</span><span class="muted">· ${projects.length - onTrack} need attention</span>`, "folder")}
    ${kpi("Open work items", String(open.length), `<b style="color:var(--text-2);font-weight:600">${mine}</b><span class="muted">assigned to you</span>`, "checkSquare")}
    ${kpi("Overdue", String(overdue.length), overdue.length ? `<span class="trend down">${overdue.length} past due date</span>` : `<span class="trend up">Nothing overdue</span>`, "clock")}
    ${kpi("Blocked", String(blocked.length), blocked.length ? `<span class="trend down">Dependencies open</span>` : `<span class="trend up">No blockers</span>`, "alert")}
  </div>`;
}

function attentionCard(tasks) {
  const list = tasks.slice(0, 5);
  return `<div class="card">
    <div class="card-head">
      <div><div class="card-title">Needs attention</div><div class="card-sub">Blocked, overdue or waiting on a dependency</div></div>
      <a href="#/tasks" style="font-size:11.5px;color:var(--accent-2);font-weight:600">All tasks</a>
    </div>
    ${list.length ? `<div class="task-list" style="border:0;background:transparent;border-radius:0">
      ${list.map((task) => `<a class="task-row" style="grid-template-columns:18px minmax(0,1fr) auto;padding:9px 0" href="#/project/${task.projectId}/tasks/${task.id}">
        ${taskTick(task)}
        <div class="task-main">
          <div class="task-title">${esc(task.title)}</div>
          <div class="task-meta"><span class="tm">${esc(projectById(task.projectId).name)}</span><span class="tm ${isOverdue(task) ? "overdue" : "blocked"}">${isOverdue(task) ? "Overdue " + fmtShort(task.due) : openBlockers(task).length + " open blocker" + (openBlockers(task).length > 1 ? "s" : "")}</span></div>
        </div>
        ${userById(task.assignee) ? avatar(userById(task.assignee), "sm") : ""}
      </a>`).join("")}
    </div>` : emptyState("check", "Nothing needs attention", "No blocked or overdue work items in your projects.")}
  </div>`;
}

function myTasksCard(open) {
  const mine = open.filter((t) => t.assignee === me().id);
  const list = mine.slice(0, 5);
  return `<div class="card">
    <div class="card-head">
      <div><div class="card-title">Assigned to you</div><div class="card-sub">${mine.length} open work item${mine.length === 1 ? "" : "s"}</div></div>
      <a href="#/tasks" style="font-size:11.5px;color:var(--accent-2);font-weight:600">My tasks</a>
    </div>
    ${list.length ? `<div class="task-list" style="border:0;background:transparent;border-radius:0">
      ${list.map((task) => `<a class="task-row" style="grid-template-columns:18px minmax(0,1fr) auto;padding:9px 0" href="#/project/${task.projectId}/tasks/${task.id}">
        ${taskTick(task)}
        <div class="task-main">
          <div class="task-title">${esc(task.title)}</div>
          <div class="task-meta"><span class="tm">${esc(projectById(task.projectId).name)}</span><span class="tm ${isOverdue(task) ? "overdue" : ""}">${fmtShort(task.due)}</span></div>
        </div>
        <span class="priority ${task.priority}">${task.priority}</span>
      </a>`).join("")}
    </div>` : emptyState("inbox", "No open tasks assigned", "You are clear for now. Pick something up from the project boards.")}
  </div>`;
}

function portfolioTable(projects) {
  return `<div class="table-wrap">
    <table class="table">
      <thead><tr><th>Project</th><th>Status</th><th>Progress</th><th>Lead</th><th>Deadline</th><th class="num">Work items</th></tr></thead>
      <tbody>
        ${projects.map((p) => {
          const lead = userById(p.leadId);
          const items = workItems(p.id);
          const percent = progress(p.id);
          return `<tr style="cursor:pointer" data-href="#/project/${p.id}/overview">
            <td><span class="strong">${esc(p.name)}</span><br><span class="mono">${p.code}</span></td>
            <td>${badge(p.status)}</td>
            <td style="min-width:150px">${progressBar(percent, toneForStatus(p.status))}</td>
            <td>${lead ? `<span class="flex items-center gap-6">${avatar(lead, "sm")}${esc(lead.name)}</span>` : "—"}</td>
            <td class="${p.deadline < TODAY && p.status !== "COMPLETED" ? "num" : ""}" style="${p.deadline < TODAY && p.status !== "COMPLETED" ? "color:var(--red)" : ""}">${fmtShort(p.deadline)}</td>
            <td class="num">${items.done}/${items.total}</td>
          </tr>`;
        }).join("")}
      </tbody>
    </table>
  </div>`;
}

function approvalCard() {
  const pending = state.pendingJoin;
  const handover = state.handoverPending;
  const joinUser = pending ? userById(pending.userId) : null;
  const fromUser = handover ? userById(handover.fromId) : null;
  const toUser = handover ? userById(handover.toId) : null;
  const project = handover ? projectById(handover.projectId) : null;
  return `<div class="card">
    <div class="card-head"><div><div class="card-title">Pending approvals</div><div class="card-sub">Owner-only actions</div></div><span class="badge blue">Owner</span></div>
    ${!pending && !handover ? emptyState("check", "No approvals waiting", "Join requests and lead handovers will appear here.") : `
      ${joinUser ? `<div class="detail-row" style="align-items:flex-start;gap:10px">
        ${avatar(joinUser)}
        <div style="flex:1;min-width:0">
          <div style="font-size:12px;color:var(--text)"><b>${esc(joinUser.name)}</b> requested to join</div>
          <div style="font-size:10.5px;color:var(--text-3);margin-top:2px">${esc(joinUser.title)} · ${relTime(pending.at)}</div>
          <div class="flex gap-6" style="margin-top:8px">
            <button class="btn btn-sm btn-primary" data-action="approve-join">Approve</button>
            <button class="btn btn-sm" data-action="decline-join">Decline</button>
          </div>
        </div>
      </div>` : ""}
      ${project && fromUser && toUser ? `<div class="detail-row" style="align-items:flex-start;gap:10px">
        <div class="tl-icon team" style="width:30px;height:30px">${icon("users", 14)}</div>
        <div style="flex:1;min-width:0">
          <div style="font-size:12px;color:var(--text)"><b>Lead handover</b> · ${esc(project.name)}</div>
          <div style="font-size:10.5px;color:var(--text-3);margin-top:2px">${esc(fromUser.name)} → ${esc(toUser.name)} · ${relTime(handover.at)}</div>
          <div class="flex gap-6" style="margin-top:8px">
            <button class="btn btn-sm btn-primary" data-action="approve-handover">Approve</button>
            <button class="btn btn-sm" data-action="decline-handover">Decline</button>
          </div>
        </div>
      </div>` : ""}
    `}
  </div>`;
}

function workloadCard() {
  const byUser = state.members.map((id) => {
    const user = userById(id);
    const open = DB.tasks.filter((t) => t.assignee === id && !["DONE", "CANCELLED"].includes(t.status) && accessibleProjects().some((p) => p.id === t.projectId));
    return { user, open: open.length };
  }).filter((row) => row.user).sort((a, b) => b.open - a.open).slice(0, 6);
  const max = Math.max(1, ...byUser.map((r) => r.open));
  return `<div class="card">
    <div class="card-head"><div><div class="card-title">Team workload</div><div class="card-sub">Open work items per engineer</div></div><a href="#/team" style="font-size:11.5px;color:var(--accent-2);font-weight:600">Team</a></div>
    <div class="chart-bars">
      ${byUser.map((row) => `<div class="chart-row">
        <span class="cr-label flex items-center gap-6">${avatar(row.user, "sm")}${esc(row.user.name.split(" ")[0])}</span>
        <span class="cr-track"><i style="width:${Math.round((row.open / max) * 100)}%;background:${row.user.color}"></i></span>
        <span class="cr-val">${row.open}</span>
      </div>`).join("")}
    </div>
  </div>`;
}

function pageHome() {
  const projects = accessibleProjects().filter((p) => !p.archived);
  const ids = new Set(projects.map((p) => p.id));
  const all = DB.tasks.filter((t) => ids.has(t.projectId));
  const open = all.filter((t) => !["DONE", "CANCELLED"].includes(t.status));
  const overdue = open.filter(isOverdue);
  const blocked = all.filter((t) => !["DONE", "CANCELLED"].includes(t.status) && (t.status === "BLOCKED" || openBlockers(t).length));
  const attention = blocked.concat(overdue).filter((task, index, arr) => arr.findIndex((t) => t.id === task.id) === index);
  const activity = DB.activity.filter((a) => !a.projectId || accessibleProjects().some((p) => p.id === a.projectId)).slice(0, 7);
  const hour = 10;
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const actions = `${canCreateProject() ? `<button class="btn" data-action="open-modal" data-modal="project">${icon("plus", 14)} New project</button>` : ""}
    ${state.role !== "viewer" && !state.offline && !DB.workspace.archived ? `<button class="btn btn-primary" data-action="open-modal" data-modal="task">${icon("plus", 14)} New task</button>` : state.role === "viewer" ? `<span class="badge slate">${icon("eye", 12)} Read-only</span>` : ""}`;

  return `${pageHead("Friday, 11 December 2026", `${greeting}, ${me().name.split(" ")[0]}`, `${state.role === "viewer" ? "You have read-only access to the shared projects in this workspace." : "Here is where the workspace stands today."}`, actions)}
    ${homeKpis(projects, open, overdue, blocked)}
    <div class="grid-2 mt-20">
      ${attentionCard(attention)}
      ${myTasksCard(open)}
    </div>
    <div class="section-head"><h2>Portfolio<span class="count">${projects.length} active</span></h2><a href="#/projects">View all ${icon("chevronRight", 13)}</a></div>
    ${portfolioTable(projects)}
    <div class="grid-2 mt-20">
      <div class="card">
        <div class="card-head"><div><div class="card-title">Recent activity</div><div class="card-sub">Across your projects</div></div></div>
        <div class="timeline">${activity.map(activityItem).join("")}</div>
      </div>
      ${isOwner() ? approvalCard() : workloadCard()}
    </div>`;
}

/* ==========================================================================
   Projects
   ========================================================================== */

function canCreateProject() { return isOwner() && !state.offline && !DB.workspace.archived; }

function pageProjects() {
  const filters = ["All", "ON TRACK", "AT RISK", "BLOCKED", "COMPLETED", "PLANNING", "Archived"];
  const projectPool = accessibleProjects();
  const visible = projectPool.filter((p) => {
    if (state.projectFilter === "Archived") return p.archived;
    if (p.archived) return false;
    return state.projectFilter === "All" || p.status === state.projectFilter;
  });
  const actions = canCreateProject() ? `<button class="btn btn-primary" data-action="open-modal" data-modal="project">${icon("plus", 14)} New project</button>` : "";
  return `${pageHead("Workspace", "Projects", `${projectPool.filter((p) => !p.archived).length} active projects · ${projectPool.filter((p) => p.archived).length} archived. Visibility depends on your project membership.`, actions)}
    <div class="chips" style="margin-bottom:16px">
      ${filters.map((filter) => {
        const count = filter === "Archived" ? projectPool.filter((p) => p.archived).length
          : filter === "All" ? projectPool.filter((p) => !p.archived).length
          : projectPool.filter((p) => !p.archived && p.status === filter).length;
        if (filter === "Archived" && !count) return "";
        return `<button class="chip ${state.projectFilter === filter ? "active" : ""}" data-action="filter-projects" data-filter="${filter}">${filter === "All" ? "All" : filter[0] + filter.slice(1).toLowerCase()} <span class="n">${count}</span></button>`;
      }).join("")}
    </div>
    ${visible.length ? `<div class="project-grid">${visible.map(projectCard).join("")}</div>`
      : emptyState("folder", "No projects in this view", "Try another filter, or create a project if you have Owner access.")}`;
}

/* ==========================================================================
   My tasks
   ========================================================================== */

function groupedTaskList(tasks, showProject = true) {
  if (!tasks.length) return emptyState("checkSquare", "No tasks in this view", "Change the filter or create a new work item.");
  return TASK_ORDER.filter((status) => tasks.some((t) => t.status === status)).map((status) => {
    const group = tasks.filter((t) => t.status === status);
    return `<div class="section-head" style="margin:18px 0 8px"><h2 style="font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--text-3)">${STATUS_META[status][0]}<span class="count">${group.length}</span></h2></div>
      <div class="task-list">${group.map((task) => taskRow(task, { showProject })).join("")}</div>`;
  }).join("");
}

function pageTasks() {
  const accessible = accessibleProjects().filter((p) => !p.archived);
  const ids = new Set(accessible.map((p) => p.id));
  const scopeMine = state.taskScope !== "all";
  const base = DB.tasks.filter((t) => ids.has(t.projectId) && (!scopeMine || t.assignee === me().id));
  const filters = ["All", "Overdue", "In progress", "Blocked", "Done"];
  const visible = base.filter((task) => {
    if (state.taskFilter === "Overdue") return isOverdue(task);
    if (state.taskFilter === "In progress") return task.status === "IN PROGRESS";
    if (state.taskFilter === "Blocked") return task.status === "BLOCKED" || openBlockers(task).length;
    if (state.taskFilter === "Done") return task.status === "DONE";
    return task.status !== "CANCELLED";
  });
  const canSwitchScope = state.role === "owner" || state.role === "lead";
  return `${pageHead("Execution", scopeMine ? "My tasks" : "All tasks", scopeMine ? `${base.filter((t) => !["DONE", "CANCELLED"].includes(t.status)).length} open work items assigned to you.` : "Every work item you can see, across accessible projects.", state.role !== "viewer" && !state.offline && !DB.workspace.archived ? `<button class="btn btn-primary" data-action="open-modal" data-modal="task">${icon("plus", 14)} New task</button>` : "")}
    <div class="toolbar">
      ${canSwitchScope ? `<div class="chips"><button class="chip ${scopeMine ? "active" : ""}" data-action="task-scope" data-scope="mine">Mine</button><button class="chip ${!scopeMine ? "active" : ""}" data-action="task-scope" data-scope="all">Everyone</button></div><span style="width:8px"></span>` : ""}
      <div class="chips">${filters.map((filter) => {
        const count = base.filter((task) => {
          if (filter === "Overdue") return isOverdue(task);
          if (filter === "In progress") return task.status === "IN PROGRESS";
          if (filter === "Blocked") return task.status === "BLOCKED" || openBlockers(task).length;
          if (filter === "Done") return task.status === "DONE";
          return task.status !== "CANCELLED";
        }).length;
        return `<button class="chip ${state.taskFilter === filter ? "active" : ""}" data-action="filter-tasks" data-filter="${filter}">${filter} <span class="n">${count}</span></button>`;
      }).join("")}</div>
    </div>
    ${state.role === "viewer" ? `<div class="offline-banner" style="border:1px solid var(--border);border-radius:9px;background:var(--panel);color:var(--text-2);margin-bottom:14px">${icon("eye", 15)}<span>Read-only access. You can open tasks and history but not change them.</span></div>` : ""}
    ${groupedTaskList(visible, true)}`;
}

/* ==========================================================================
   Team
   ========================================================================== */

function pageTeam() {
  const members = state.members.map((id) => userById(id)).filter(Boolean);
  const pending = isOwner() && state.pendingJoin ? userById(state.pendingJoin.userId) : null;
  return `${pageHead("Workspace", "Team", "Company roles decide what people can do across the workspace. Project roles refine it per project.", isOwner() ? `<button class="btn" data-action="open-modal" data-modal="invite">${icon("plus", 14)} Invite member</button>` : "")}
    ${pending ? `<div class="card" style="margin-bottom:16px;border-color:rgba(59,130,246,.35)">
      <div class="card-head"><div><div class="card-title">Join request</div><div class="card-sub">${esc(pending.name)} · ${esc(pending.title)} · ${relTime(state.pendingJoin.at)}</div></div><span class="badge blue">Owner review</span></div>
      <div class="flex items-center gap-8">${avatar(pending, "lg")}<div style="flex:1;font-size:12px;color:var(--text-2)">Requested access to <b style="color:var(--text)">${esc(DB.workspace.name)}</b> as a Member.</div>
        <button class="btn btn-sm btn-primary" data-action="approve-join">Approve</button>
        <button class="btn btn-sm" data-action="decline-join">Decline</button></div>
    </div>` : ""}
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>Member</th><th>Company role</th><th>Projects</th><th>Open items</th><th>Joined</th>${isOwner() ? "<th></th>" : ""}</tr></thead>
        <tbody>
          ${members.map((user) => {
            const projectCount = user.role === "OWNER" ? DB.projects.filter((p) => !p.archived).length : DB.projectMembers.filter((m) => m.userId === user.id).length;
            const open = DB.tasks.filter((t) => t.assignee === user.id && !["DONE", "CANCELLED"].includes(t.status) && accessibleProjects().some((p) => p.id === t.projectId)).length;
            return `<tr>
              <td><span class="flex items-center gap-8">${avatar(user)}<span><span class="strong">${esc(user.name)}</span><br><span class="mono">${esc(user.title)}</span></span></span></td>
              <td>${roleBadge(user.role)}</td>
              <td>${projectCount}</td>
              <td>${open}</td>
              <td>${user.id === "u1" ? "2 Apr 2026" : user.id === "u4" ? "7 Dec 2026" : "12 May 2026"}</td>
              ${isOwner() ? `<td class="num">${user.role === "OWNER" ? `<span class="muted" style="font-size:10.5px">Workspace owner</span>` : `<select class="select" style="height:28px;width:110px;font-size:11px" data-role-select="${user.id}"><option ${user.role === "LEAD" ? "selected" : ""}>LEAD</option><option ${user.role === "MEMBER" ? "selected" : ""}>MEMBER</option><option ${user.role === "VIEWER" ? "selected" : ""}>VIEWER</option></select>`}</td>` : ""}
            </tr>`;
          }).join("")}
        </tbody>
      </table>
    </div>
    <div class="grid-2 even mt-20">
      <div class="card">
        <div class="card-title">Role model</div>
        <div class="card-sub" style="margin-bottom:12px">What each company role can do by default</div>
        <div class="detail-list">
          <div class="detail-row"><span class="dr-label">Owner</span><span class="dr-val">Full workspace, billing and approvals</span></div>
          <div class="detail-row"><span class="dr-label">Lead</span><span class="dr-val">Own projects, members and handovers</span></div>
          <div class="detail-row"><span class="dr-label">Member</span><span class="dr-val">Task, BOM and documentation edits</span></div>
          <div class="detail-row"><span class="dr-label">Viewer</span><span class="dr-val">Read-only access to shared projects</span></div>
        </div>
      </div>
      <div class="card">
        <div class="card-title">Pending invitations</div>
        <div class="card-sub" style="margin-bottom:12px">Invitations expire after 14 days</div>
        <div class="empty" style="padding:22px 0">
          <div class="e-icon">${icon("inbox", 18)}</div>
          <h3>No open invitations</h3>
          <p>Everyone invited has accepted. New invitations appear here until they are accepted.</p>
        </div>
      </div>
    </div>`;
}

/* ==========================================================================
   Settings
   ========================================================================== */

function pageSettings() {
  const dark = state.theme === "dark";
  const light = state.theme === "light";
  const system = state.theme === "system";
  return `${pageHead("Account", "Settings", "Profile, appearance and workspace configuration.")}
    <div class="settings-layout">
      <nav class="settings-nav">
        <a href="#/settings" class="active">${icon("users", 15)} Profile</a>
        <a href="#/settings" data-action="scroll-to" data-target="appearance">${icon("sun", 15)} Appearance</a>
        <a href="#/settings" data-action="scroll-to" data-target="workspace">${icon("layers", 15)} Workspace</a>
        <a href="#/settings" data-action="scroll-to" data-target="notifications">${icon("bell", 15)} Notifications</a>
        <a href="#/settings" data-action="scroll-to" data-target="session">${icon("lock", 15)} Session</a>
      </nav>
      <div class="settings-panel">
        <section class="setting-card" id="profile">
          <h3>Profile</h3>
          <p class="sc-sub">Your name and title appear on tasks, comments and activity.</p>
          <div class="setting-avatar">${avatar(me(), "lg")}<div><div style="font-size:13px;font-weight:600">${esc(me().name)}</div><div class="sa-meta">${esc(me().title)} · ${roleBadge(me().role)}</div></div></div>
          <div class="form-grid">
            <div class="field"><label>Full name</label><input class="input" id="profile-name" value="${esc(me().name)}" ${state.role === "viewer" ? "disabled" : ""} /></div>
            <div class="field"><label>Job title</label><input class="input" id="profile-title" value="${esc(me().title)}" ${state.role === "viewer" ? "disabled" : ""} /></div>
            <div class="field"><label>Email</label><input class="input" value="${esc(me().name.toLowerCase().replace(/[^a-z]+/g, ".").replace(/^\.|\.$/g, ""))}@vega.example" disabled /></div>
            <div class="field"><label>Company role</label><input class="input" value="${COMPANY_LABEL[me().role]}" disabled /></div>
          </div>
          <div class="flex gap-8 mt-14"><button class="btn btn-primary" data-action="save-profile" ${state.role === "viewer" ? "disabled" : ""}>${icon("save", 14)} Save profile</button><span style="font-size:10.5px;color:var(--text-3);align-self:center">Role changes are made by the workspace Owner.</span></div>
        </section>

        <section class="setting-card" id="appearance">
          <h3>Appearance</h3>
          <p class="sc-sub">The interface is dark-first. Light mode is fully supported.</p>
          <div class="theme-grid">
            <button class="theme-opt ${dark ? "active" : ""}" data-action="set-theme" data-theme-opt="dark"><span class="swatch dark"></span>Dark</button>
            <button class="theme-opt ${light ? "active" : ""}" data-action="set-theme" data-theme-opt="light"><span class="swatch light"></span>Light</button>
            <button class="theme-opt ${system ? "active" : ""}" data-action="set-theme" data-theme-opt="system"><span class="swatch sys"></span>System</button>
          </div>
        </section>

        <section class="setting-card" id="workspace">
          <h3>Workspace</h3>
          <p class="sc-sub">Shared configuration for ${esc(DB.workspace.name)}. ${isOwner() ? "As Owner you can change these values." : "Only the workspace Owner can change these values."}</p>
          <div class="form-grid">
            <div class="field"><label>Workspace name</label><input class="input" id="ws-name" value="${esc(DB.workspace.name)}" ${isOwner() ? "" : "disabled"} /></div>
            <div class="field"><label>Currency</label><select class="select" id="ws-currency" ${isOwner() ? "" : "disabled"}><option>USD</option><option ${DB.workspace.currency === "EUR" ? "selected" : ""}>EUR</option><option ${DB.workspace.currency === "GBP" ? "selected" : ""}>GBP</option></select></div>
            <div class="field"><label>Time zone</label><select class="select" id="ws-timezone" ${isOwner() ? "" : "disabled"}><option>Europe/Berlin</option><option>Europe/London</option><option>America/New_York</option><option>Asia/Tokyo</option></select></div>
            <div class="field"><label>Units</label><select class="select" id="ws-units" ${isOwner() ? "" : "disabled"}><option>Metric</option><option>Imperial</option></select></div>
          </div>
          ${isOwner() ? `<div class="flex gap-8 mt-14"><button class="btn btn-primary" data-action="save-workspace">${icon("save", 14)} Save workspace</button></div>
          <div class="detail-row" style="margin-top:16px"><div class="dr-label"><span style="color:${DB.workspace.archived ? "var(--amber)" : "var(--red)"}">${icon("archive", 14)} ${DB.workspace.archived ? "Workspace archived" : "Archive workspace"}</span><div style="font-size:10.5px;color:var(--text-3);margin-top:2px">${DB.workspace.archived ? "All data is read-only until restored." : "Read-only after archiving. Reversible by the Owner."}</div></div>${DB.workspace.archived ? `<button class="btn btn-sm" data-action="restore-workspace">Restore workspace</button>` : `<button class="btn btn-danger btn-sm" data-action="open-modal" data-modal="archive-workspace">Archive</button>`}</div>` : `<div class="demo-hint" style="margin-top:8px">${icon("lock", 12)} Workspace settings are restricted to the Owner. Switch to Owner in the sidebar to try them.</div>`}
        </section>

        <section class="setting-card" id="notifications">
          <h3>Notifications</h3>
          <p class="sc-sub">Choose what reaches you in-app. Email delivery is configured per workspace.</p>
          ${[
            ["Assignments", "When a task is assigned to you", true],
            ["Mentions", "When someone mentions you in a comment", true],
            ["Deadline reminders", "48 hours before a task is due", true],
            ["Weekly digest", "Monday summary of your projects", false]
          ].map(([title, sub, on], index) => `<div class="setting-row"><div class="sr-main"><b>${title}</b><span>${sub}</span></div><label class="switch"><input type="checkbox" ${on ? "checked" : ""} data-notif-toggle="${index}" /><span class="track"></span></label></div>`).join("")}
        </section>

        <section class="setting-card" id="session">
          <h3>Session</h3>
          <p class="sc-sub">This is a front-end prototype. Authentication and data persistence arrive with the Firebase integration.</p>
          <div class="detail-row"><span class="dr-label">Signed in as</span><span class="dr-val flex items-center gap-6">${avatar(me(), "sm")}${esc(me().name)} · ${ROLE_LABEL[state.role]} demo</span></div>
          <div class="detail-row"><span class="dr-label">Workspace</span><span class="dr-val">${esc(DB.workspace.name)}</span></div>
          <div class="detail-row"><span class="dr-label">Data</span><span class="dr-val">Local demo dataset</span></div>
          <div class="flex gap-8 mt-14"><button class="btn" data-action="sign-out">${icon("logout", 14)} Sign out</button><button class="btn btn-ghost" data-action="reset-demo">Reset demo data</button></div>
        </section>
      </div>
    </div>`;
}
