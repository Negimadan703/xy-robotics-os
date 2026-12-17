/* XY OS — routing, rendering and interaction handlers. */
"use strict";

/* ==========================================================================
   Routing
   ========================================================================== */

function parseRoute() {
  const raw = location.hash.replace(/^#\/?/, "");
  const parts = raw.split("/").filter(Boolean).map((part) => {
    try { return decodeURIComponent(part); } catch (error) { return part; }
  });
  if (!parts.length) return { name: "home", parts: [] };
  return { name: parts[0], parts };
}

function routeContent(route) {
  if (route.name === "projects") return pageProjects();
  if (route.name === "tasks") return pageTasks();
  if (route.name === "team") return pageTeam();
  if (route.name === "settings") return pageSettings();
  if (route.name === "project") {
    const project = projectById(route.parts[1]);
    if (!project || !can("view", project.id)) return projectAccessDenied();
    const tab = route.parts[2] || "overview";
    if (tab === "docs" && route.parts[3]) return projectDoc(project, route.parts[3]);
    if (tab === "tasks") return projectTasks(project);
    if (tab === "bom") return projectBom(project);
    if (tab === "docs") return projectDocs(project);
    if (tab === "team") return projectTeam(project);
    if (tab === "activity") return projectActivity(project);
    return projectOverview(project);
  }
  return pageHome();
}

function render(preserveScroll = false) {
  applyTheme();
  if (!state.signedIn) {
    app.innerHTML = pageLogin();
    app.className = "";
    overlayRoot.innerHTML = "";
    return;
  }
  const route = parseRoute();
  const content = routeContent(route);
  app.innerHTML = shell(route, content);

  let overlay = "";
  if (route.name === "project") {
    const project = projectById(route.parts[1]);
    if (project && route.parts[2] === "tasks" && route.parts[3]) {
      const task = taskById(route.parts[3]);
      if (task) overlay += taskDrawer(project, task);
    }
  }
  app.insertAdjacentHTML("beforeend", overlay);
  overlayRoot.innerHTML = state.searchOpen ? palette() : currentModal();

  if (state.searchOpen) {
    const input = document.getElementById("palette-input");
    if (input) input.focus();
  }
  if (!preserveScroll) window.scrollTo({ top: 0, behavior: "auto" });
}

/* ==========================================================================
   Validation helpers
   ========================================================================== */

function requireValue(value, message) {
  if (!String(value === undefined || value === null ? "" : value).trim()) {
    toast(message, "error");
    return false;
  }
  return true;
}

function refreshProjectMembership(projectId) {
  const project = projectById(projectId);
  if (!project) return;
  project.memberIds = DB.projectMembers.filter((m) => m.projectId === projectId).map((m) => m.userId);
}

function applyHandover(projectId, toId) {
  const project = projectById(projectId);
  if (!project) return;
  const previousLead = project.leadId;
  DB.projectMembers.forEach((membership) => {
    if (membership.projectId !== projectId) return;
    if (membership.userId === previousLead) membership.role = "PROJECT_MEMBER";
    if (membership.userId === toId) membership.role = "PROJECT_LEAD";
  });
  if (!DB.projectMembers.some((m) => m.projectId === projectId && m.userId === toId)) {
    DB.projectMembers.push({ projectId, userId: toId, role: "PROJECT_LEAD" });
  }
  project.leadId = toId;
  refreshProjectMembership(projectId);
  logActivity(projectId, "team", `transferred project lead to <b>${esc(userById(toId).name)}</b>`, true);
}

/* ==========================================================================
   Modal form submission
   ========================================================================== */

function submitForm(name, form) {
  const data = new FormData(form);

  if (name === "login") {
    const email = data.get("email");
    const password = data.get("password");
    if (!requireValue(email, "Enter your work email.")) return;
    if (!requireValue(password, "Enter your password.")) return;
    state.signedIn = true;
    state.authError = "";
    store.set("xy.session", "1");
    if (!location.hash || location.hash === "#/login") location.hash = "#/home";
    render(false);
    toast(`Signed in as ${me().name}`, "success");
    return;
  }

  if (name === "comment") {
    if (!guard()) return;
    const taskId = form.dataset.task;
    const task = taskById(taskId);
    if (!task) return;
    if (!can("comment", task.projectId)) { toast("Your role cannot comment here.", "error"); return; }
    const text = String(data.get("text") || "").trim();
    if (!requireValue(text, "Write a comment first.")) return;
    if (!DB.comments[taskId]) DB.comments[taskId] = [];
    DB.comments[taskId].push({ id: "c" + Date.now(), authorId: me().id, text, at: new Date().toISOString() });
    task.updatedAt = TODAY;
    toast("Comment added", "success");
    render(true);
    return;
  }

  if (name === "project-create" || name === "project-edit") {
    if (!guard()) return;
    if (!isOwner()) { toast("Only the workspace Owner can manage projects.", "error"); return; }
    const title = String(data.get("name") || "").trim();
    if (!requireValue(title, "Project name is required.")) return;
    const leadId = String(data.get("lead") || me().id);
    if (name === "project-create") {
      const id = "p" + Date.now();
      const code = String(data.get("code") || "").trim() || "PRJ-" + String(DB.projects.length + 1).padStart(2, "0");
      DB.projects.unshift({
        id, name: title, code, status: String(data.get("status") || "PLANNING"),
        leadId, start: TODAY, deadline: String(data.get("deadline") || "2027-03-31"), archived: false,
        memberIds: [me().id, leadId].filter((v, i, arr) => arr.indexOf(v) === i),
        description: String(data.get("description") || ""), objective: String(data.get("objective") || "")
      });
      DB.projectMembers.push({ projectId: id, userId: leadId, role: "PROJECT_LEAD" });
      logActivity(id, "project", `created <b>${esc(title)}</b>`, true);
      state.modal = null;
      location.hash = `#/project/${id}/overview`;
      render(false);
      toast(`Project “${title}” created`, "success");
      return;
    }
    const project = projectById(form.dataset.project);
    if (!project) return;
    if (project.leadId !== leadId) {
      applyHandover(project.id, leadId);
    }
    project.name = title;
    project.code = String(data.get("code") || project.code).trim() || project.code;
    project.status = String(data.get("status") || project.status);
    project.deadline = String(data.get("deadline") || project.deadline);
    project.description = String(data.get("description") || "");
    project.objective = String(data.get("objective") || "");
    logActivity(project.id, "project", `updated project details for <b>${esc(project.name)}</b>`, true);
    state.modal = null;
    render(true);
    toast("Project updated", "success");
    return;
  }

  if (name === "task-create" || name === "task-edit") {
    if (!guard()) return;
    if (name === "task-create") {
      const projectId = String(data.get("project") || "");
      if (!can("createTask", projectId)) { toast("You cannot create tasks in that project.", "error"); return; }
      const title = String(data.get("title") || "").trim();
      if (!requireValue(title, "Task title is required.")) return;
      const task = {
        id: "t" + Date.now(), projectId, title,
        status: String(data.get("status") || "TODO"),
        priority: String(data.get("priority") || "MEDIUM"),
        assignee: String(data.get("assignee") || me().id),
        createdBy: me().id,
        due: String(data.get("due") || TODAY),
        labels: [], parentId: null, blockedBy: [],
        description: String(data.get("description") || ""),
        createdAt: TODAY, updatedAt: TODAY
      };
      DB.tasks.push(task);
      logActivity(projectId, "task", `added <b>${esc(title)}</b> to ${esc(projectById(projectId).name)}`);
      state.modal = null;
      render(true);
      toast("Task created", "success");
      return;
    }
    const task = taskById(form.dataset.task);
    if (!task) return;
    if (!canEditTask(task)) { toast("You can only edit work assigned to you or created by you.", "error"); return; }
    const title = String(data.get("title") || "").trim();
    if (!requireValue(title, "Task title is required.")) return;
    const nextStatus = String(data.get("status") || task.status);
    if (nextStatus === "DONE" && (childTasks(task.id).some((k) => k.status !== "DONE" && k.status !== "CANCELLED") || openBlockers(task).length)) {
      toast("Cannot complete: open subtasks or blockers remain.", "error");
      return;
    }
    task.title = title;
    task.assignee = String(data.get("assignee") || task.assignee);
    task.priority = String(data.get("priority") || task.priority);
    task.due = String(data.get("due") || task.due);
    task.status = nextStatus;
    task.description = String(data.get("description") || "");
    task.updatedAt = TODAY;
    logActivity(task.projectId, "task", `updated <b>${esc(task.title)}</b>`);
    state.modal = null;
    render(true);
    toast("Task updated", "success");
    return;
  }

  if (name === "member-add") {
    if (!guard()) return;
    const projectId = form.dataset.project;
    if (!can("manageMembers", projectId)) { toast("Only the Project Lead can add members.", "error"); return; }
    const userId = String(data.get("user") || "");
    if (!userId) { toast("Everyone is already a member.", "error"); return; }
    if (DB.projectMembers.some((m) => m.projectId === projectId && m.userId === userId) || (projectById(projectId).memberIds || []).includes(userId)) { toast("This person is already a member.", "error"); return; }
    const role = String(data.get("role") || "PROJECT_MEMBER");
    DB.projectMembers.push({ projectId, userId, role });
    const project = projectById(projectId);
    if (role === "PROJECT_LEAD") project.leadId = userId;
    refreshProjectMembership(projectId);
    logActivity(projectId, "team", `added <b>${esc(userById(userId).name)}</b> as ${PROLE_LABEL[role]}`);
    state.modal = null;
    render(true);
    toast(`${userById(userId).name} added to ${project.name}`, "success");
    return;
  }

  if (name === "bom-add") {
    if (!guard()) return;
    const projectId = form.dataset.project;
    if (!can("editBom", projectId)) { toast("Your role cannot edit the BOM.", "error"); return; }
    const part = String(data.get("part") || "").trim();
    if (!requireValue(part, "Part name is required.")) return;
    const row = {
      id: "b" + Date.now(), projectId, part,
      manufacturer: String(data.get("manufacturer") || ""),
      partNumber: String(data.get("partNumber") || ""),
      qty: Math.max(1, Number(data.get("qty")) || 1),
      unit: String(data.get("unit") || "pcs"),
      price: Math.max(0, Number(data.get("price")) || 0),
      supplierId: String(data.get("supplier") || "s4"),
      status: String(data.get("status") || "NEEDED")
    };
    DB.bom.push(row);
    logActivity(projectId, "bom", `added <b>${esc(part)}</b> to the BOM`);
    state.modal = null;
    render(true);
    toast("BOM line added", "success");
    return;
  }

  if (name === "doc-create") {
    if (!guard()) return;
    const projectId = form.dataset.project;
    if (!can("editDocs", projectId)) { toast("Your role cannot create documents.", "error"); return; }
    const title = String(data.get("title") || "").trim();
    if (!requireValue(title, "Document title is required.")) return;
    const doc = {
      id: "doc" + Date.now(), projectId, title, version: 1,
      updatedBy: me().id, updatedAt: TODAY,
      content: String(data.get("content") || "## Draft\n"),
      revisions: []
    };
    DB.docs.push(doc);
    logActivity(projectId, "doc", `created <b>${esc(title)}</b>`);
    state.modal = null;
    location.hash = `#/project/${projectId}/docs/${doc.id}`;
    render(false);
    toast("Document created", "success");
    return;
  }

  if (name === "handover") {
    if (!guard()) return;
    const projectId = form.dataset.project;
    if (!can("handover", projectId)) { toast("Only the Project Lead can transfer ownership.", "error"); return; }
    const toId = String(data.get("user") || "");
    if (!toId) return;
    if (isOwner()) {
      applyHandover(projectId, toId);
      toast(`Project lead transferred to ${userById(toId).name}`, "success");
    } else {
      state.handoverPending = { projectId, fromId: projectById(projectId).leadId, toId, at: new Date().toISOString() };
      logActivity(projectId, "team", `requested lead handover to <b>${esc(userById(toId).name)}</b>`, true);
      DB.notifications.unshift({ id: "n" + Date.now(), type: "handover", icon: "handover", title: "Project Lead handover needs approval", body: `${projectById(projectId).name} · ${userById(toId).name} proposed`, at: new Date().toISOString(), read: false, ownerOnly: true });
      toast("Handover request sent to the workspace Owner.", "success");
    }
    state.modal = null;
    render(true);
    return;
  }

  if (name === "invite") {
    if (!guard()) return;
    const email = String(data.get("email") || "").trim();
    if (!requireValue(email, "Email address is required.")) return;
    const role = String(data.get("role") || "MEMBER");
    const projectId = String(data.get("project") || "") || null;
    logActivity(projectId, "team", `invited <b>${esc(email)}</b> as ${COMPANY_LABEL[role]}`, true);
    state.modal = null;
    render(true);
    toast(`Invitation sent to ${email}`, "success");
    return;
  }
}

/* ==========================================================================
   Actions
   ========================================================================== */

function navigate(href) {
  state.searchOpen = false;
  state.modal = null;
  if (location.hash === href) {
    render(false);
  } else {
    location.hash = href;
  }
}

function handleAction(actionEl) {
  const action = actionEl.dataset.action;
  const d = actionEl.dataset;

  switch (action) {
    case "set-role": {
      state.role = d.role;
      store.set("xy.role", d.role);
      state.projectFilter = "All";
      state.taskFilter = "All";
      state.projectTaskFilter = "All";
      state.activityFilter = "All";
      state.notifOpen = false;
      state.searchOpen = false;
      state.modal = null;
      state.navOpen = false;
      render(true);
      toast(`Viewing as ${ROLE_LABEL[d.role]} — ${me().name}`, "info");
      break;
    }
    case "toggle-nav":
      state.navOpen = !state.navOpen;
      render(true);
      break;
    case "close-nav":
      state.navOpen = false;
      render(true);
      break;
    case "toggle-theme": {
      const next = resolvedTheme() === "dark" ? "light" : "dark";
      state.theme = next;
      store.set("xy.theme", next);
      render(true);
      break;
    }
    case "set-theme": {
      state.theme = d.themeOpt;
      store.set("xy.theme", state.theme);
      render(true);
      toast(`${state.theme === "system" ? "System" : state.theme[0].toUpperCase() + state.theme.slice(1)} appearance`, "info");
      break;
    }
    case "toggle-offline":
      state.offline = !state.offline;
      render(true);
      toast(state.offline ? "Connection lost. Edits are not accepted." : "Back online. Editing is re-enabled.", state.offline ? "error" : "success");
      break;
    case "toggle-notifs":
      state.notifOpen = !state.notifOpen;
      render(true);
      break;
    case "mark-all-read":
      DB.notifications.forEach((n) => { if (!n.ownerOnly || isOwner()) n.read = true; });
      render(true);
      toast("All notifications marked read", "success");
      break;
    case "read-notif": {
      const notif = DB.notifications.find((n) => n.id === d.notif);
      if (notif) notif.read = true;
      state.notifOpen = false;
      render(true);
      break;
    }
    case "open-search":
      state.searchOpen = true;
      state.searchQuery = "";
      state.paletteIndex = 0;
      render(true);
      break;
    case "close-search":
      state.searchOpen = false;
      render(true);
      break;
    case "palette-go":
      navigate(d.href);
      break;
    case "open-modal":
      state.modal = { type: d.modal, projectId: d.project || null, taskId: d.task || null };
      state.notifOpen = false;
      render(true);
      break;
    case "close-modal":
      state.modal = null;
      render(true);
      break;
    case "submit-modal": {
      const form = document.getElementById("modal-form");
      if (form) submitForm(d.form, form);
      break;
    }
    case "filter-projects":
      state.projectFilter = d.filter;
      render(true);
      break;
    case "task-scope":
      state.taskScope = d.scope;
      state.taskFilter = "All";
      render(true);
      break;
    case "filter-tasks":
      state.taskFilter = d.filter;
      render(true);
      break;
    case "project-task-filter":
      state.projectTaskFilter = d.filter;
      render(true);
      break;
    case "filter-activity":
      state.activityFilter = d.filter;
      render(true);
      break;
    case "scroll-to": {
      const target = document.getElementById(d.target);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      break;
    }
    case "sso":
      toast("SSO is not configured in this demo. Use the email sign-in.", "info");
      break;
    case "sign-out":
      state.signedIn = false;
      state.modal = null;
      state.searchOpen = false;
      store.set("xy.session", "0");
      location.hash = "#/login";
      render(false);
      toast("Signed out", "info");
      break;
    case "reset-demo":
      store.set("xy.role", "owner");
      store.set("xy.theme", "dark");
      store.set("xy.session", "1");
      window.location.reload();
      break;
    case "save-profile": {
      if (!guard()) return;
      if (state.role === "viewer") { toast("Viewers cannot edit the profile.", "error"); return; }
      const name = document.getElementById("profile-name");
      const title = document.getElementById("profile-title");
      if (!requireValue(name.value, "Name is required.")) return;
      const user = me();
      user.name = name.value.trim();
      user.title = title.value.trim() || user.title;
      user.initials = user.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
      render(true);
      toast("Profile saved", "success");
      break;
    }
    case "save-workspace": {
      if (!guard()) return;
      if (!isOwner()) { toast("Only the Owner can change workspace settings.", "error"); return; }
      DB.workspace.name = document.getElementById("ws-name").value.trim() || DB.workspace.name;
      DB.workspace.currency = document.getElementById("ws-currency").value;
      DB.workspace.timezone = document.getElementById("ws-timezone").value;
      DB.workspace.units = document.getElementById("ws-units").value;
      logActivity(null, "project", "updated workspace settings", true);
      render(true);
      toast("Workspace settings saved", "success");
      break;
    }
    case "restore-workspace": {
      if (!isOwner()) { toast("Only the Owner can restore the workspace.", "error"); return; }
      DB.workspace.archived = false;
      logActivity(null, "project", "restored the workspace", true);
      render(true);
      toast("Workspace restored. Editing is re-enabled.", "success");
      break;
    }
    case "approve-join": {
      if (!guard()) return;
      if (!state.pendingJoin) return;
      const user = userById(state.pendingJoin.userId);
      if (user && !state.members.includes(user.id)) state.members.push(user.id);
      state.pendingJoin = null;
      const notif = DB.notifications.find((n) => n.type === "join");
      if (notif) notif.read = true;
      logActivity(null, "team", `approved <b>${esc(user.name)}</b> as a workspace Member`, true);
      render(true);
      toast(`${user.name} joined ${DB.workspace.name}`, "success");
      break;
    }
    case "decline-join": {
      if (!guard()) return;
      const user = state.pendingJoin ? userById(state.pendingJoin.userId) : null;
      state.pendingJoin = null;
      const notif = DB.notifications.find((n) => n.type === "join");
      if (notif) notif.read = true;
      if (user) logActivity(null, "team", `declined the join request from <b>${esc(user.name)}</b>`, true);
      render(true);
      toast("Join request declined", "info");
      break;
    }
    case "approve-handover": {
      if (!guard()) return;
      if (!state.handoverPending) return;
      const pending = state.handoverPending;
      applyHandover(pending.projectId, pending.toId);
      state.handoverPending = null;
      const notif = DB.notifications.find((n) => n.type === "handover");
      if (notif) notif.read = true;
      render(true);
      toast(`Handover approved · ${userById(pending.toId).name} is now Project Lead`, "success");
      break;
    }
    case "decline-handover": {
      if (!guard()) return;
      state.handoverPending = null;
      const notif = DB.notifications.find((n) => n.type === "handover");
      if (notif) notif.read = true;
      render(true);
      toast("Handover request declined", "info");
      break;
    }
    case "archive-project": {
      if (!guard()) return;
      if (!can("archive", d.project)) { toast("Only the Project Lead can archive this project.", "error"); return; }
      state.modal = { type: "archive-project", projectId: d.project };
      render(true);
      break;
    }
    case "confirm-archive-project": {
      if (!guard()) return;
      const project = projectById(d.project);
      if (!project || !can("archive", project.id)) { toast("You cannot archive this project.", "error"); return; }
      project.archived = true;
      logActivity(project.id, "project", `archived <b>${esc(project.name)}</b>`, true);
      state.modal = null;
      navigate("#/projects");
      toast(`“${project.name}” archived. Nothing was deleted.`, "success");
      break;
    }
    case "restore-project": {
      if (!guard()) return;
      const project = projectById(d.project);
      if (!project || projectRole(project.id) !== "PROJECT_LEAD") { toast("Only the Project Lead can restore this project.", "error"); return; }
      project.archived = false;
      logActivity(project.id, "project", `restored <b>${esc(project.name)}</b> from the archive`, true);
      render(true);
      toast(`“${project.name}” restored`, "success");
      break;
    }
    case "confirm-archive-workspace": {
      if (!guard()) return;
      if (!isOwner()) return;
      DB.workspace.archived = true;
      state.modal = null;
      logActivity(null, "project", "archived the workspace", true);
      render(true);
      toast("Workspace archived. All data is now read-only.", "success");
      break;
    }
    case "remove-member": {
      if (!guard()) return;
      const project = projectById(d.project);
      if (!project || !can("manageMembers", project.id)) { toast("Only the Project Lead can remove members.", "error"); return; }
      if (project.leadId === d.user) { toast("Transfer the lead before removing the current lead.", "error"); return; }
      DB.projectMembers = DB.projectMembers.filter((m) => !(m.projectId === d.project && m.userId === d.user));
      refreshProjectMembership(d.project);
      const user = userById(d.user);
      logActivity(d.project, "team", `removed <b>${esc(user ? user.name : "a member")}</b> from the project`);
      render(true);
      toast(`${user ? user.name : "Member"} removed from ${project.name}`, "info");
      break;
    }
    case "edit-doc":
      state.editingDoc = d.doc;
      state.docDraft = (docById(d.doc) || {}).content || "";
      render(true);
      break;
    case "cancel-doc-edit":
      state.editingDoc = null;
      render(true);
      break;
    case "save-doc": {
      if (!guard()) return;
      const doc = docById(d.doc);
      if (!doc || !can("editDocs", doc.projectId)) { toast("You cannot edit this document.", "error"); return; }
      const editor = document.getElementById("doc-editor");
      const content = editor ? editor.value : "";
      if (!content.trim()) { toast("Document cannot be empty.", "error"); return; }
      doc.revisions = (doc.revisions || []).filter((rev) => rev.version !== doc.version);
      doc.revisions.push({ version: doc.version, at: doc.updatedAt, by: doc.updatedBy, note: `Revision ${doc.version}`, content: doc.content });
      doc.content = content;
      doc.version += 1;
      doc.updatedAt = TODAY;
      doc.updatedBy = me().id;
      state.editingDoc = null;
      logActivity(doc.projectId, "doc", `updated <b>${esc(doc.title)}</b> to v${doc.version}`);
      render(true);
      toast(`Saved as version ${doc.version}`, "success");
      break;
    }
    case "restore-doc":
      state.modal = { type: "restore-doc", docId: d.doc, version: Number(d.version) };
      render(true);
      break;
    case "confirm-restore-doc": {
      if (!guard()) return;
      const doc = docById(d.doc);
      const version = Number(d.version);
      const rev = doc ? (doc.revisions || []).find((r) => r.version === version) : null;
      if (!doc || !rev) { toast("Revision not found.", "error"); return; }
      if (!rev.content) { toast("This revision has no stored content in the demo dataset.", "error"); return; }
      doc.revisions = (doc.revisions || []).filter((entry) => entry.version !== doc.version);
      doc.revisions.push({ version: doc.version, at: doc.updatedAt, by: doc.updatedBy, note: `Revision ${doc.version}`, content: doc.content });
      doc.content = rev.content;
      doc.version += 1;
      doc.updatedAt = TODAY;
      doc.updatedBy = me().id;
      state.modal = null;
      logActivity(doc.projectId, "doc", `restored <b>${esc(doc.title)}</b> from v${version}`);
      render(true);
      toast(`Restored v${version} as v${doc.version}`, "success");
      break;
    }
    case "close-task": {
      const parts = parseRoute().parts;
      if (parts[0] === "project" && parts[2] === "tasks") {
        navigate(`#/project/${parts[1]}/tasks`);
      }
      break;
    }
    case "toggle-subtask": {
      if (!guard()) return;
      const task = taskById(d.task);
      if (!task) return;
      if (!canEditTask(task)) { toast("You cannot edit this work item.", "error"); return; }
      task.status = task.status === "DONE" ? "TODO" : "DONE";
      task.updatedAt = TODAY;
      logActivity(task.projectId, "task", `marked <b>${esc(task.title)}</b> as ${task.status === "DONE" ? "done" : "to do"}`);
      render(true);
      break;
    }
    default:
      break;
  }
}

/* ==========================================================================
   Event wiring
   ========================================================================== */

document.addEventListener("click", (event) => {
  const actionEl = event.target.closest("[data-action]");
  const stopEl = event.target.closest("[data-stop]");
  if (actionEl && stopEl && !stopEl.contains(actionEl)) return;

  if (actionEl) {
    event.preventDefault();
    handleAction(actionEl);
    return;
  }

  const row = event.target.closest("[data-href]");
  if (row) {
    event.preventDefault();
    navigate(row.dataset.href);
  }
});

document.addEventListener("submit", (event) => {
  const form = event.target.closest("form[data-form]");
  if (!form) return;
  event.preventDefault();
  submitForm(form.dataset.form, form);
});

document.addEventListener("change", (event) => {
  const taskSelect = event.target.closest("[data-task-status]");
  if (taskSelect) {
    const task = taskById(taskSelect.dataset.taskStatus);
    if (!task) return;
    if (!guard()) { render(true); return; }
    if (!canEditTask(task)) { toast("You cannot change this task.", "error"); render(true); return; }
    const next = taskSelect.value;
    if (next === "DONE") {
      const openKids = childTasks(task.id).filter((k) => k.status !== "DONE" && k.status !== "CANCELLED");
      const blockers = openBlockers(task);
      if (openKids.length || blockers.length) {
        const reasons = [];
        if (openKids.length) reasons.push(openKids.length + " open subtask" + (openKids.length > 1 ? "s" : ""));
        if (blockers.length) reasons.push(blockers.length + " open blocker" + (blockers.length > 1 ? "s" : ""));
        toast(`Cannot complete: ${reasons.join(" and ")} ${reasons.length > 1 ? "are" : "is"} still open.`, "error");
        render(true);
        return;
      }
    }
    task.status = next;
    task.updatedAt = TODAY;
    logActivity(task.projectId, "task", `moved <b>${esc(task.title)}</b> to ${STATUS_META[next][0]}`);
    render(true);
    toast(`Moved to ${STATUS_META[next][0]}`, "success");
    return;
  }

  const roleSelect = event.target.closest("[data-role-select]");
  if (roleSelect) {
    if (!guard()) { render(true); return; }
    if (!isOwner()) { toast("Only the Owner can change company roles.", "error"); render(true); return; }
    const user = userById(roleSelect.dataset.roleSelect);
    if (!user) return;
    user.role = roleSelect.value;
    logActivity(null, "team", `changed <b>${esc(user.name)}</b> to ${COMPANY_LABEL[user.role]}`, true);
    render(true);
    toast(`${user.name} is now ${COMPANY_LABEL[user.role]}`, "success");
    return;
  }

  const bomSelect = event.target.closest("[data-bom-status]");
  if (bomSelect) {
    if (!guard()) { render(true); return; }
    const row = DB.bom.find((b) => b.id === bomSelect.dataset.bomStatus);
    if (!row) return;
    if (!can("editBom", row.projectId)) { toast("Your role cannot edit the BOM.", "error"); render(true); return; }
    row.status = bomSelect.value;
    logActivity(row.projectId, "bom", `marked <b>${esc(row.part)}</b> as ${STATUS_META[row.status][0].toLowerCase()}`);
    render(true);
    toast("BOM status updated", "success");
    return;
  }

  const toggle = event.target.closest("[data-notif-toggle]");
  if (toggle) {
    toast(toggle.checked ? "Notification enabled" : "Notification muted", "info");
    return;
  }

  const roleSwitch = event.target.closest("[data-role-switch]");
  if (roleSwitch) {
    state.role = roleSwitch.value;
    store.set("xy.role", state.role);
    state.projectFilter = "All";
    state.taskFilter = "All";
    state.projectTaskFilter = "All";
    state.activityFilter = "All";
    state.notifOpen = false;
    state.searchOpen = false;
    state.modal = null;
    state.navOpen = false;
    render(true);
    toast(`Viewing as ${ROLE_LABEL[state.role]} — ${me().name}`, "info");
    return;
  }
});

document.addEventListener("input", (event) => {
  if (event.target.id === "palette-input") {
    state.searchQuery = event.target.value;
    state.paletteIndex = 0;
    refreshPalette();
    return;
  }
  if (event.target.id === "doc-editor") {
    state.docDraft = event.target.value;
    const counter = event.target.parentElement.querySelector("div span:last-child");
    if (counter) counter.textContent = `${state.docDraft.length} characters`;
  }
});

document.addEventListener("keydown", (event) => {
  const paletteOpen = state.searchOpen;
  const tag = (event.target.tagName || "").toLowerCase();
  const typing = tag === "input" || tag === "textarea" || tag === "select";

  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    state.searchOpen = !state.searchOpen;
    state.searchQuery = "";
    state.paletteIndex = 0;
    render(true);
    return;
  }

  if (event.key === "Escape") {
    if (paletteOpen) { state.searchOpen = false; render(true); return; }
    if (state.modal) { state.modal = null; render(true); return; }
    if (state.notifOpen) { state.notifOpen = false; render(true); return; }
    if (parseRoute().parts[2] === "tasks" && parseRoute().parts[3]) { handleAction({ dataset: { action: "close-task" } }); return; }
    return;
  }

  if (!paletteOpen) return;

  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const count = state.paletteItemCount || 0;
    if (!count) return;
    state.paletteIndex = (state.paletteIndex + (event.key === "ArrowDown" ? 1 : -1) + count) % count;
    refreshPalette();
    return;
  }

  if (event.key === "Enter") {
    const items = document.querySelectorAll(".palette-item");
    const selected = document.querySelector(".palette-item.sel") || items[0];
    if (selected) {
      event.preventDefault();
      navigate(selected.dataset.href);
    }
  }
});

window.addEventListener("hashchange", () => {
  state.notifOpen = false;
  state.searchOpen = false;
  state.modal = null;
  render(false);
});

/* Login form submits even when the app shell is not rendered. */
document.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !state.signedIn) {
    const form = document.querySelector('form[data-form="login"]');
    if (form && event.target.closest('form[data-form="login"]')) {
      event.preventDefault();
      submitForm("login", form);
    }
  }
});

/* ==========================================================================
   Boot
   ========================================================================== */

if (!location.hash) location.hash = state.signedIn ? "#/home" : "#/login";
render(false);
