/* XY OS — project workspace: overview, tasks, BOM, docs, team, activity. */
"use strict";

const PROJECT_TABS = [
  ["overview", "Overview"],
  ["tasks", "Tasks"],
  ["bom", "BOM"],
  ["docs", "Documentation"],
  ["team", "Team"],
  ["activity", "Activity"]
];

function projectTabs(project, active) {
  const taskCount = DB.tasks.filter((t) => t.projectId === project.id && !t.parentId).length;
  const docCount = DB.docs.filter((d) => d.projectId === project.id).length;
  const counts = { tasks: taskCount, docs: docCount };
  return `<div class="tabs">
    ${PROJECT_TABS.map(([key, label]) => `<a class="tab ${active === key ? "active" : ""}" href="#/project/${project.id}/${key}">${label}${counts[key] ? `<span class="n">${counts[key]}</span>` : ""}</a>`).join("")}
  </div>`;
}

function projectHeader(project) {
  const lead = userById(project.leadId);
  const canManage = can("manageMembers", project.id);
  const canEdit = can("editProject", project.id);
  const archived = project.archived;
  return `<div class="proj-head">
    <div style="min-width:0">
      <div class="proj-id"><span class="mono">${project.code}</span>${badge(project.status)}${archived ? `<span class="badge slate">${icon("archive", 11)} Archived</span>` : ""}${canEdit ? `<span class="badge blue outline">${icon("lock", 10)} You can edit</span>` : `<span class="badge slate">Read-only</span>`}</div>
      <h1 class="proj-title">${esc(project.name)}</h1>
      <div class="proj-meta">
        <span class="pm">${icon("users", 13)} Lead <b>${lead ? esc(lead.name) : "Unassigned"}</b></span>
        <span class="pm">${avatarStack(project.memberIds, 5)} <b>${project.memberIds.length}</b> member${project.memberIds.length === 1 ? "" : "s"}</span>
        <span class="pm">${icon("calendar", 13)} Due <b>${fmtDate(project.deadline)}</b></span>
        <span class="pm">${icon("clock", 13)} Started <b>${fmtDate(project.start)}</b></span>
      </div>
    </div>
    <div class="proj-actions">
      ${can("createTask", project.id) && !archived ? `<button class="btn" data-action="open-modal" data-modal="task" data-project="${project.id}">${icon("plus", 14)} New task</button>` : ""}
      ${canEdit ? `<button class="btn" data-action="open-modal" data-modal="project-edit" data-project="${project.id}">${icon("edit", 14)} Edit</button>` : ""}
      ${canManage ? `<button class="btn icon-btn" style="width:36px" data-action="open-modal" data-modal="handover" data-project="${project.id}" title="Transfer project lead">${icon("arrowRight", 16)}</button>` : ""}
      ${canEdit && !archived ? `<button class="btn" data-action="archive-project" data-project="${project.id}" title="Archive project">${icon("archive", 15)}</button>` : ""}
      ${archived && projectRole(project.id) === "PROJECT_LEAD" ? `<button class="btn btn-primary" data-action="restore-project" data-project="${project.id}">${icon("archive", 14)} Restore project</button>` : ""}
    </div>
  </div>`;
}

function progressStrip(project) {
  const percent = progress(project.id);
  const items = workItems(project.id);
  return `<div class="proj-progress">
    <div><div class="pp-label">Overall progress</div><div class="pp-val">${percent === null ? "—" : percent + "%"}</div></div>
    <div class="pp-bar"><i style="width:${percent || 0}%"></i></div>
    <div class="pp-sub">${items.done} of ${items.total} work items complete · cancelled excluded</div>
  </div>`;
}

function statusDonut(project) {
  const all = DB.tasks.filter((t) => t.projectId === project.id && t.status !== "CANCELLED");
  const parents = new Set(all.filter((t) => t.parentId).map((t) => t.parentId));
  const tasks = all.filter((t) => !parents.has(t.id));
  const groups = [
    ["DONE", "Done", "var(--green)"],
    ["IN PROGRESS", "In progress", "var(--accent)"],
    ["REVIEW", "Review", "var(--amber)"],
    ["BLOCKED", "Blocked", "var(--red)"],
    ["TODO", "To do", "var(--border-2)"]
  ].map(([status, label, color]) => ({ status, label, color, count: tasks.filter((t) => t.status === status).length }));
  const total = tasks.length || 1;
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const segments = groups.filter((g) => g.count).map((group) => {
    const length = (group.count / total) * circumference;
    const segment = `<circle cx="64" cy="64" r="${radius}" fill="none" stroke="${group.color}" stroke-width="12" stroke-dasharray="${length} ${circumference - length}" stroke-dashoffset="${-offset}" />`;
    offset += length;
    return segment;
  }).join("");
  const done = tasks.filter((t) => t.status === "DONE").length;
  return `<div class="donut-wrap">
    <div class="donut"><svg width="128" height="128" viewBox="0 0 128 128"><circle cx="64" cy="64" r="${radius}" fill="none" stroke="var(--panel-3)" stroke-width="12" />${segments}</svg><div class="donut-center"><div><b>${Math.round((done / total) * 100)}%</b><span>complete</span></div></div></div>
    <div class="legend">
      ${groups.map((group) => `<div class="lg"><i style="background:${group.color}"></i>${group.label}<b>${group.count}</b></div>`).join("")}
    </div>
  </div>`;
}

function projectOverview(project) {
  const open = DB.tasks.filter((t) => t.projectId === project.id && !["DONE", "CANCELLED"].includes(t.status) && !t.parentId).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 5);
  const activity = DB.activity.filter((a) => a.projectId === project.id).slice(0, 6);
  const items = workItems(project.id);
  const blocked = DB.tasks.filter((t) => t.projectId === project.id && !["DONE", "CANCELLED"].includes(t.status) && (t.status === "BLOCKED" || openBlockers(t).length)).length;
  const lead = userById(project.leadId);
  return `${projectHeader(project)}
    ${projectTabs(project, "overview")}
    ${progressStrip(project)}
    <div class="stat-strip" style="margin-bottom:16px">
      <div class="ss"><b>${items.done}/${items.total}</b><span>Work items complete</span></div>
      <div class="ss"><b>${fmtMoney(bomTotal(project.id))}</b><span>Approved BOM value</span></div>
      <div class="ss"><b style="color:${blocked ? "var(--red)" : "inherit"}">${blocked}</b><span>Blocked or dependency-waiting</span></div>
    </div>
    <div class="grid-2">
      <div class="flex" style="flex-direction:column;gap:16px;min-width:0">
        <div class="card">
          <div class="card-head"><div><div class="card-title">Upcoming work</div><div class="card-sub">Open items by due date</div></div><a href="#/project/${project.id}/tasks" style="font-size:11.5px;color:var(--accent-2);font-weight:600">All tasks</a></div>
          ${open.length ? `<div class="task-list" style="border:0">${open.map((task) => taskRow(task, { compact: true })).join("")}</div>` : emptyState("checkSquare", "No open work items", can("createTask", project.id) ? "Create the first task to start tracking progress." : "This project has no open work items.", can("createTask", project.id) ? `<button class="btn btn-primary btn-sm" style="margin-top:12px" data-action="open-modal" data-modal="task" data-project="${project.id}">${icon("plus", 13)} New task</button>` : "")}
        </div>
        <div class="card">
          <div class="card-head"><div><div class="card-title">Recent activity</div><div class="card-sub">Latest changes in this project</div></div><a href="#/project/${project.id}/activity" style="font-size:11.5px;color:var(--accent-2);font-weight:600">Full log</a></div>
          <div class="timeline">${activity.map(activityItem).join("")}</div>
        </div>
      </div>
      <div class="flex" style="flex-direction:column;gap:16px;min-width:0">
        <div class="card">
          <div class="card-title" style="margin-bottom:12px">Project brief</div>
          <p style="font-size:12px;color:var(--text-2);line-height:1.6;margin-bottom:14px">${esc(project.description)}</p>
          <div style="background:var(--panel-2);border:1px solid var(--border);border-radius:9px;padding:10px 12px;margin-bottom:14px">
            <div style="font-size:9.5px;text-transform:uppercase;letter-spacing:.07em;color:var(--text-3);font-weight:600;margin-bottom:4px">Objective</div>
            <div style="font-size:11.5px;color:var(--text);line-height:1.5">${esc(project.objective)}</div>
          </div>
          <div class="detail-list">
            <div class="detail-row"><span class="dr-label">${icon("users", 14)} Project lead</span><span class="dr-val">${lead ? esc(lead.name) : "Unassigned"}</span></div>
            <div class="detail-row"><span class="dr-label">${icon("calendar", 14)} Deadline</span><span class="dr-val">${fmtDate(project.deadline)}</span></div>
            <div class="detail-row"><span class="dr-label">${icon("package", 14)} Last BOM total</span><span class="dr-val">${fmtMoney(bomTotal(project.id))}</span></div>
            <div class="detail-row"><span class="dr-label">${icon("layers", 14)} Documentation</span><span class="dr-val">${DB.docs.filter((d) => d.projectId === project.id).length} documents</span></div>
          </div>
        </div>
        <div class="card">
          <div class="card-title" style="margin-bottom:14px">Status breakdown</div>
          ${statusDonut(project)}
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title">Project team</div><a href="#/project/${project.id}/team" style="font-size:11.5px;color:var(--accent-2);font-weight:600">Manage</a></div>
          <div class="flex" style="flex-direction:column;gap:9px">
            ${project.memberIds.map((id) => {
              const user = userById(id);
              if (!user) return "";
              return `<div class="flex items-center gap-8"><a href="#/team" class="flex items-center gap-8" style="min-width:0;flex:1">${avatar(user)}<span style="min-width:0"><span style="display:block;font-size:12px;font-weight:550">${esc(user.name)}</span><span style="font-size:10px;color:var(--text-3)">${esc(user.title)}</span></span></a>${roleBadge(user.role)}</div>`;
            }).join("")}
          </div>
        </div>
      </div>
    </div>`;
}

function projectTasks(project) {
  const tasks = DB.tasks.filter((t) => t.projectId === project.id);
  const filters = ["All", "Open", "In progress", "Review", "Blocked", "Done", "Cancelled"];
  const visible = tasks.filter((task) => {
    if (state.projectTaskFilter === "Open") return !["DONE", "CANCELLED"].includes(task.status);
    if (state.projectTaskFilter === "In progress") return task.status === "IN PROGRESS";
    if (state.projectTaskFilter === "Review") return task.status === "REVIEW";
    if (state.projectTaskFilter === "Blocked") return task.status === "BLOCKED" || openBlockers(task).length;
    if (state.projectTaskFilter === "Done") return task.status === "DONE";
    if (state.projectTaskFilter === "Cancelled") return task.status === "CANCELLED";
    return true;
  });
  const top = visible.filter((t) => !t.parentId);

  return `${projectHeader(project)}
    ${projectTabs(project, "tasks")}
    <div class="toolbar">
      <div class="chips">${filters.map((filter) => `<button class="chip ${(state.projectTaskFilter || "All") === filter ? "active" : ""}" data-action="project-task-filter" data-filter="${filter}">${filter}${filter === "All" ? ` <span class="n">${tasks.filter((t) => !t.parentId).length}</span>` : ""}</button>`).join("")}</div>
      <div class="spacer"></div>
      ${state.role !== "viewer" ? `<button class="btn btn-primary" data-action="open-modal" data-modal="task" data-project="${project.id}">${icon("plus", 14)} New task</button>` : `<span class="badge slate">${icon("eye", 11)} Read-only</span>`}
    </div>
    ${!top.length ? emptyState("checkSquare", "No tasks in this view", "Clear the filter to see the full task list.") : TASK_ORDER.filter((status) => top.some((t) => t.status === status)).map((status) => {
      const group = top.filter((t) => t.status === status);
      return `<div class="section-head" style="margin:18px 0 8px"><h2 style="font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--text-3)">${STATUS_META[status][0]}<span class="count">${group.length}</span></h2></div>
      <div class="task-list">${group.map((task) => {
        const kids = childTasks(task.id);
        const doneKids = kids.filter((k) => k.status === "DONE").length;
        const extra = kids.length ? `<span class="tm">${icon("layers", 10)} ${doneKids}/${kids.length} subtasks</span>` : "";
        return taskRow(task, { extra });
      }).join("")}</div>`;
    }).join("")}`;
}

function projectBom(project) {
  const rows = DB.bom.filter((b) => b.projectId === project.id);
  const total = rows.reduce((sum, b) => sum + b.qty * b.price, 0);
  const received = rows.filter((b) => b.status === "RECEIVED").length;
  const canEdit = can("editBom", project.id);
  return `${projectHeader(project)}
    ${projectTabs(project, "bom")}
    <div class="stat-strip" style="margin-bottom:16px">
      <div class="ss"><b>${rows.length}</b><span>Line items</span></div>
      <div class="ss"><b>${fmtMoney(total)}</b><span>Extended cost</span></div>
      <div class="ss"><b>${received}/${rows.length}</b><span>Parts received</span></div>
    </div>
    <div class="toolbar"><div><div class="card-title">Bill of materials</div><div class="card-sub">Prices in ${DB.workspace.currency} · excludes tax and shipping</div></div><div class="spacer"></div>${canEdit ? `<button class="btn btn-primary" data-action="open-modal" data-modal="bom" data-project="${project.id}">${icon("plus", 14)} Add part</button>` : `<span class="badge slate">${icon("eye", 11)} Read-only</span>`}</div>
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>Part</th><th>Part number</th><th class="num">Qty</th><th class="num">Unit</th><th class="num">Extended</th><th>Supplier</th><th>Status</th></tr></thead>
        <tbody>
          ${rows.map((row) => {
            const supplier = supplierById(row.supplierId);
            return `<tr>
              <td><span class="strong">${esc(row.part)}</span><br><span style="font-size:10px;color:var(--text-3)">${esc(row.manufacturer)}</span></td>
              <td class="mono">${esc(row.partNumber)}</td>
              <td class="num">${row.qty} ${esc(row.unit)}</td>
              <td class="num">${fmtMoney(row.price)}</td>
              <td class="num strong">${fmtMoney(row.qty * row.price)}</td>
              <td>${supplier ? esc(supplier.name) : "—"}</td>
              <td>${canEdit ? `<select class="select" style="height:28px;width:104px;font-size:10.5px" data-bom-status="${row.id}">${["NEEDED", "ORDERED", "RECEIVED"].map((status) => `<option value="${status}" ${row.status === status ? "selected" : ""}>${STATUS_META[status][0]}</option>`).join("")}</select>` : badge(row.status)}</td>
            </tr>`;
          }).join("")}
          <tr class="total"><td colspan="4">Total extended cost</td><td class="num">${fmtMoney(total)}</td><td colspan="2"></td></tr>
        </tbody>
      </table>
    </div>
    ${!canEdit ? `<div class="demo-hint" style="margin-top:12px">${icon("lock", 12)} BOM editing is available to Project Leads and Members. You are viewing this project as ${PROLE_LABEL[projectRole(project.id)] || "a Viewer"}.</div>` : ""}`;
}

function docExcerpt(content, length = 140) {
  const text = String(content || "")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#") && !line.startsWith("```"))
    .join(" ")
    .replace(/[*>`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > length ? text.slice(0, length) + "…" : text;
}

function projectDocs(project) {
  const docs = DB.docs.filter((d) => d.projectId === project.id);
  const canEdit = can("editDocs", project.id);
  return `${projectHeader(project)}
    ${projectTabs(project, "docs")}
    <div class="toolbar"><div><div class="card-title">Documentation</div><div class="card-sub">Versioned documents · each save creates an immutable revision</div></div><div class="spacer"></div><button class="btn" data-action="open-modal" data-modal="doc" data-project="${project.id}" ${canEdit ? "" : "disabled"}>${icon("plus", 14)} New document</button></div>
    ${docs.length ? `<div class="project-grid">
      ${docs.map((doc) => {
        const editor = userById(doc.updatedBy);
        return `<a class="project-card" href="#/project/${project.id}/docs/${doc.id}" style="min-height:150px">
          <div class="pc-top"><span class="badge blue outline">${icon("file", 11)} v${doc.version}</span><span class="pc-code">${esc(project.code)}-DOC</span></div>
          <div class="pc-title" style="font-size:14px">${esc(doc.title)}</div>
          <div class="pc-desc">${esc(docExcerpt(doc.content, 130))}</div>
          <div class="pc-foot"><span class="pc-due">${editor ? avatar(editor, "sm") : ""} ${editor ? esc(editor.name) : "—"} · ${fmtShort(doc.updatedAt)}</span><span class="pc-code">v${doc.version}</span></div>
        </a>`;
      }).join("")}
    </div>` : emptyState("file", "No documents yet", "Project documentation will appear here once the first document is created.", canEdit ? `<button class="btn btn-primary" style="margin-top:12px" data-action="open-modal" data-modal="doc" data-project="${project.id}">Create document</button>` : "")}`;
}

function renderMarkdown(text) {
  const lines = String(text || "").split("\n");
  let html = "";
  let inCode = false;
  let inList = false;
  let inOl = false;
  const closeLists = () => {
    if (inList) { html += "</ul>"; inList = false; }
    if (inOl) { html += "</ol>"; inOl = false; }
  };
  const inline = (value) => esc(value)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
  for (const raw of lines) {
    const line = raw.replace(/\s+$/, "");
    if (line.startsWith("```")) {
      closeLists();
      html += inCode ? "</code></pre>" : "<pre><code>";
      inCode = !inCode;
      continue;
    }
    if (inCode) { html += esc(line) + "\n"; continue; }
    if (!line.trim()) { closeLists(); continue; }
    if (line.startsWith("### ")) { closeLists(); html += `<h3>${inline(line.slice(4))}</h3>`; continue; }
    if (line.startsWith("## ")) { closeLists(); html += `<h2>${inline(line.slice(3))}</h2>`; continue; }
    if (line.startsWith("> ")) { closeLists(); html += `<blockquote>${inline(line.slice(2))}</blockquote>`; continue; }
    if (line.startsWith("- ")) {
      if (!inList) { closeLists(); html += "<ul>"; inList = true; }
      html += `<li>${inline(line.slice(2))}</li>`;
      continue;
    }
    if (/^\d+\.\s/.test(line)) {
      if (!inOl) { closeLists(); html += "<ol>"; inOl = true; }
      html += `<li>${inline(line.replace(/^\d+\.\s/, ""))}</li>`;
      continue;
    }
    closeLists();
    html += `<p>${inline(line)}</p>`;
  }
  closeLists();
  if (inCode) html += "</code></pre>";
  return html;
}

function projectDoc(project, docId) {
  const doc = docById(docId);
  if (!doc || doc.projectId !== project.id) return emptyState("file", "Document not found", "It may have been removed.");
  const canEdit = can("editDocs", project.id) && !state.offline;
  const editing = state.editingDoc === doc.id;
  const editor = userById(doc.updatedBy);
  const revisions = (doc.revisions || []).slice().sort((a, b) => b.version - a.version);
  const currentVersion = doc.version;
  const currentRev = revisions.find((rev) => rev.version === doc.version);
  const olderRevisions = revisions.filter((rev) => rev.version !== doc.version);
  const currentAuthor = currentRev ? userById(currentRev.by) : editor;

  return `${projectHeader(project)}
    ${projectTabs(project, "docs")}
    <div class="flex items-center gap-8" style="margin-bottom:14px;font-size:11.5px"><a href="#/project/${project.id}/docs" style="color:var(--accent-2);font-weight:600;display:flex;align-items:center;gap:5px">${icon("arrowLeft", 13)} All documents</a><span class="muted">/ ${esc(doc.title)}</span></div>
    <div class="doc-layout">
      <div class="doc-card">
        <div class="doc-head">
          <div style="width:38px;height:38px;border-radius:9px;background:var(--accent-weak);border:1px solid rgba(59,130,246,.25);display:grid;place-items:center;color:var(--accent-2);flex:none">${icon("file", 18)}</div>
          <div class="dh-meta">
            <h2>${esc(doc.title)}</h2>
            <div class="dm-sub"><span class="badge blue outline">v${currentVersion}</span><span>Updated ${fmtDate(doc.updatedAt)} by ${esc(editor ? editor.name : "—")}</span><span>·</span><span>${revisions.length} revisions</span></div>
          </div>
          <div class="flex gap-6">
            ${editing
              ? `<button class="btn btn-sm" data-action="cancel-doc-edit">Cancel</button><button class="btn btn-sm btn-primary" data-action="save-doc" data-doc="${doc.id}">${icon("save", 13)} Save v${currentVersion + 1}</button>`
              : `<button class="btn btn-sm" data-action="edit-doc" data-doc="${doc.id}" ${canEdit ? "" : "disabled"} title="${canEdit ? "Edit document" : "Read-only"}">${icon("edit", 13)} Edit</button>`}
          </div>
        </div>
        ${editing
          ? `<div class="doc-editor"><textarea id="doc-editor" spellcheck="true">${esc(state.docDraft)}</textarea><div style="display:flex;justify-content:space-between;margin-top:9px;font-size:10.5px;color:var(--text-3)"><span>Markdown supported · saving creates an immutable revision.</span><span>${state.docDraft.length} characters</span></div></div>`
          : `<div class="doc-content">${renderMarkdown(doc.content)}</div>`}
      </div>
      <aside class="doc-history">
        <div class="dh flex items-center" style="justify-content:space-between">Revision history <span class="badge slate">${revisions.length}</span></div>
        <div class="rev current">
          <span class="rev-v">v${currentVersion}</span>
          <div class="rev-main"><div class="rev-note">${currentRev ? esc(currentRev.note) : "Current version"}</div><div class="rev-meta">${esc(currentAuthor ? currentAuthor.name : "—")} · ${fmtDate(doc.updatedAt)}</div></div>
        </div>
        ${olderRevisions.map((rev) => {
          const author = userById(rev.by);
          return `<div class="rev">
            <span class="rev-v">v${rev.version}</span>
            <div class="rev-main">
              <div class="rev-note">${esc(rev.note || "Revision")}</div>
              <div class="rev-meta">${esc(author ? author.name : "—")} · ${fmtDate(rev.at)}</div>
            </div>
            <button class="rev-restore" data-action="restore-doc" data-doc="${doc.id}" data-version="${rev.version}" ${canEdit ? "" : "disabled"} style="${canEdit ? "" : "opacity:.4;cursor:not-allowed"}">Restore</button>
          </div>`;
        }).join("")}
      </aside>
    </div>`;
}

function projectTeam(project) {
  const members = DB.projectMembers.filter((m) => m.projectId === project.id);
  const lead = userById(project.leadId);
  const canManage = can("manageMembers", project.id);
  return `${projectHeader(project)}
    ${projectTabs(project, "team")}
    <div class="toolbar"><div><div class="card-title">Project team</div><div class="card-sub">Project roles are scoped to this project only</div></div><div class="spacer"></div>
      ${canManage ? `<button class="btn" data-action="open-modal" data-modal="member" data-project="${project.id}">${icon("plus", 14)} Add member</button><button class="btn" data-action="open-modal" data-modal="handover" data-project="${project.id}">${icon("arrowRight", 14)} Transfer lead</button>` : ""}
    </div>
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>Member</th><th>Project role</th><th>Company role</th><th>Open items</th><th>Access</th>${canManage ? "<th></th>" : ""}</tr></thead>
        <tbody>
          ${members.map((membership) => {
            const user = userById(membership.userId);
            if (!user) return "";
            const open = DB.tasks.filter((t) => t.projectId === project.id && t.assignee === user.id && !["DONE", "CANCELLED"].includes(t.status)).length;
            const isLead = project.leadId === user.id;
            return `<tr>
              <td><span class="flex items-center gap-8">${avatar(user)}<span><span class="strong">${esc(user.name)}</span><br><span class="mono">${esc(user.title)}</span></span></span></td>
              <td>${isLead ? `<span class="badge blue">${icon("target", 10)} Project Lead</span>` : `<span class="badge slate">${PROLE_LABEL[membership.role]}</span>`}</td>
              <td>${roleBadge(user.role)}</td>
              <td>${open}</td>
              <td style="font-size:11px">${membership.role === "PROJECT_VIEWER" ? "Read-only" : membership.role === "PROJECT_MEMBER" ? "Edit own work" : "Full project control"}</td>
              ${canManage ? `<td class="num">${isLead ? `<span class="muted" style="font-size:10.5px">Current lead</span>` : `<button class="btn btn-sm" data-action="remove-member" data-project="${project.id}" data-user="${user.id}">Remove</button>`}</td>` : ""}
            </tr>`;
          }).join("")}
        </tbody>
      </table>
    </div>
    <div class="card mt-20" style="display:flex;align-items:center;gap:14px">
      ${lead ? avatar(lead, "lg") : ""}
      <div style="flex:1"><div class="card-title">Project lead: ${lead ? esc(lead.name) : "Unassigned"}</div><div class="card-sub">The Project Lead has full control over tasks, members, BOM and documents in this project. Lead handover requires Owner approval.</div></div>
      ${canManage && lead && lead.id === me().id ? `<button class="btn" data-action="open-modal" data-modal="handover" data-project="${project.id}">Transfer lead</button>` : ""}
    </div>`;
}

function projectActivity(project) {
  const types = { All: null, Tasks: "task", BOM: "bom", Docs: "doc", Team: "team", Project: "project" };
  const filter = state.activityFilter in types ? state.activityFilter : "All";
  const entries = DB.activity.filter((a) => a.projectId === project.id && (!types[filter] || a.type === types[filter]));
  return `${projectHeader(project)}
    ${projectTabs(project, "activity")}
    <div class="toolbar"><div class="chips">${Object.keys(types).map((key) => `<button class="chip ${filter === key ? "active" : ""}" data-action="filter-activity" data-filter="${key}">${key}</button>`).join("")}</div><div class="spacer"></div><span class="muted" style="font-size:11px">${entries.length} events</span></div>
    <div class="card" style="padding:8px 18px">
      ${entries.length ? `<div class="timeline">${entries.map(activityItem).join("")}</div>` : emptyState("activity", "No activity in this view", "Try another filter to see project history.")}
    </div>`;
}

function projectAccessDenied() {
  return `<div class="card" style="max-width:560px;margin:60px auto">
    ${emptyState("lock", "You do not have access to this project", "Ask the workspace Owner or the Project Lead to add you as a member. Project visibility is limited to the people assigned to it.")}
    <div style="text-align:center;margin-top:4px"><a class="btn" href="#/projects">Back to projects</a></div>
  </div>`;
}
