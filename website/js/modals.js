/* XY OS — modals for create, edit, archive and approval flows. */
"use strict";

function modalShell(title, sub, body, foot) {
  return `<div class="modal-overlay" data-action="close-modal">
    <div class="modal" data-stop="1" role="dialog" aria-modal="true">
      <div class="modal-head"><div style="flex:1"><h2>${esc(title)}</h2>${sub ? `<div class="mh-sub">${sub}</div>` : ""}</div><button class="icon-btn" data-action="close-modal" aria-label="Close">${icon("x", 16)}</button></div>
      <div class="modal-body">${body}</div>
      <div class="modal-foot">${foot}</div>
    </div>
  </div>`;
}

function memberOptions(selected) {
  return state.members.map((id) => {
    const user = userById(id);
    if (!user) return "";
    return `<option value="${user.id}" ${selected === user.id ? "selected" : ""}>${esc(user.name)} — ${esc(user.title)}</option>`;
  }).join("");
}

function projectOptions(selected) {
  const allowed = accessibleProjects().filter((p) => !p.archived && can("createTask", p.id));
  return allowed.map((p) => `<option value="${p.id}" ${selected === p.id ? "selected" : ""}>${esc(p.name)}</option>`).join("");
}

function modalProject(isEdit) {
  const project = isEdit ? projectById(state.modal.projectId) : null;
  if (isEdit && !project) return "";
  const leads = state.members.map((id) => userById(id)).filter(Boolean);
  return modalShell(isEdit ? "Edit project" : "New project", isEdit ? `${project.code} · changes are logged to activity` : "Creates a project, a Project Lead membership and an activity entry.",
    `<form data-form="${isEdit ? "project-edit" : "project-create"}" data-project="${project ? project.id : ""}" id="modal-form">
      <div class="form-grid">
        <div class="field" style="grid-column:span 2"><label>Project name</label><input class="input" name="name" value="${project ? esc(project.name) : ""}" placeholder="e.g. Atlas Arm v3" required /></div>
        <div class="field"><label>Project code</label><input class="input" name="code" value="${project ? esc(project.code) : ""}" placeholder="ATL-03" /></div>
        <div class="field"><label>Status</label><select class="select" name="status">${["PLANNING", "ON TRACK", "AT RISK", "BLOCKED", "COMPLETED"].map((s) => `<option value="${s}" ${project && project.status === s ? "selected" : ""}>${STATUS_META[s][0]}</option>`).join("")}</select></div>
        <div class="field"><label>Project lead</label><select class="select" name="lead">${leads.map((u) => `<option value="${u.id}" ${(project ? project.leadId : me().id) === u.id ? "selected" : ""}>${esc(u.name)}</option>`).join("")}</select></div>
        <div class="field"><label>Deadline</label><input class="input" name="deadline" type="date" value="${project ? project.deadline : "2027-03-31"}" /></div>
        <div class="field" style="grid-column:span 2"><label>Objective</label><input class="input" name="objective" value="${project ? esc(project.objective) : ""}" placeholder="What does success look like?" /></div>
        <div class="field" style="grid-column:span 2"><label>Description</label><textarea class="textarea" name="description" style="min-height:80px" placeholder="Scope and context for the team">${project ? esc(project.description) : ""}</textarea></div>
      </div>
    </form>`,
    `<button class="btn" data-action="close-modal">Cancel</button><button class="btn btn-primary" data-action="submit-modal" data-form="${isEdit ? "project-edit" : "project-create"}">${icon(isEdit ? "save" : "plus", 14)} ${isEdit ? "Save changes" : "Create project"}</button>`);
}

function modalTask(isEdit) {
  const task = isEdit ? taskById(state.modal.taskId) : null;
  if (isEdit && !task) return "";
  const preselected = state.modal.projectId || (task ? task.projectId : "");
  const options = projectOptions(preselected);
  if (!options) return modalShell("No editable projects", "You do not have task-creation access in any project.", `<p style="font-size:12px;color:var(--text-2)">Ask a Project Lead to add you as a member, or switch to a role with edit access.</p>`, `<button class="btn" data-action="close-modal">Close</button>`);
  const projectId = preselected && can("createTask", preselected) ? preselected : accessibleProjects().find((p) => can("createTask", p.id)).id;
  const assignMember = task ? task.assignee : me().id;
  const members = (DB.projectMembers.filter((m) => m.projectId === projectId).map((m) => m.userId)).filter((v, i, arr) => arr.indexOf(v) === i);
  if (!members.includes(me().id) && can("createTask", projectId)) members.push(me().id);
  return modalShell(isEdit ? "Edit task" : "New task", isEdit ? `${task.id.toUpperCase()} · ${esc(projectById(task.projectId).name)}` : "Work items roll up into project progress automatically.",
    `<form data-form="${isEdit ? "task-edit" : "task-create"}" data-task="${task ? task.id : ""}" id="modal-form">
      <div class="field"><label>Title</label><input class="input" name="title" value="${task ? esc(task.title) : ""}" placeholder="What needs to happen?" required /></div>
      ${isEdit ? "" : `<div class="field"><label>Project</label><select class="select" name="project">${options}</select></div>`}
      <div class="form-grid">
        <div class="field"><label>Assignee</label><select class="select" name="assignee">${members.map((id) => { const u = userById(id); return u ? `<option value="${u.id}" ${assignMember === u.id ? "selected" : ""}>${esc(u.name)}</option>` : ""; }).join("")}</select></div>
        <div class="field"><label>Priority</label><select class="select" name="priority">${["LOW", "MEDIUM", "HIGH", "URGENT"].map((p) => `<option value="${p}" ${(task ? task.priority : "MEDIUM") === p ? "selected" : ""}>${p[0] + p.slice(1).toLowerCase()}</option>`).join("")}</select></div>
        <div class="field"><label>Due date</label><input class="input" name="due" type="date" value="${task ? task.due : "2026-12-24"}" /></div>
        <div class="field"><label>Status</label><select class="select" name="status">${["TODO", "IN PROGRESS", "BLOCKED", "REVIEW"].map((s) => `<option value="${s}" ${(task ? task.status : "TODO") === s ? "selected" : ""}>${STATUS_META[s][0]}</option>`).join("")}</select></div>
      </div>
      <div class="field"><label>Description</label><textarea class="textarea" name="description" style="min-height:90px" placeholder="Context, acceptance criteria, links">${task ? esc(task.description) : ""}</textarea></div>
    </form>`,
    `<button class="btn" data-action="close-modal">Cancel</button><button class="btn btn-primary" data-action="submit-modal" data-form="${isEdit ? "task-edit" : "task-create"}">${icon(isEdit ? "save" : "plus", 14)} ${isEdit ? "Save task" : "Create task"}</button>`);
}

function modalMember() {
  const project = projectById(state.modal.projectId);
  if (!project) return "";
  const existing = DB.projectMembers.filter((m) => m.projectId === project.id).map((m) => m.userId);
  const candidates = state.members.filter((id) => !existing.includes(id) && !project.memberIds.includes(id));
  return modalShell("Add project member", `${esc(project.name)} · grants access scoped to this project only.`,
    `<form data-form="member-add" data-project="${project.id}" id="modal-form">
      <div class="field"><label>Person</label><select class="select" name="user">${candidates.length ? candidates.map((id) => { const u = userById(id); return u ? `<option value="${u.id}">${esc(u.name)} — ${esc(u.title)}</option>` : ""; }).join("") : `<option value="">Everyone is already a member</option>`}</select></div>
      <div class="field"><label>Project role</label><select class="select" name="role"><option value="PROJECT_MEMBER">Project Member — can create and edit own work</option><option value="PROJECT_VIEWER">Project Viewer — read-only</option><option value="PROJECT_LEAD">Project Lead — full project control</option></select></div>
      <div class="demo-hint">${icon("lock", 12)} Adding someone as Project Lead does not remove the current lead. Use “Transfer lead” for a full handover.</div>
    </form>`,
    `<button class="btn" data-action="close-modal">Cancel</button><button class="btn btn-primary" data-action="submit-modal" data-form="member-add" ${candidates.length ? "" : "disabled"}>${icon("plus", 14)} Add member</button>`);
}

function modalBom() {
  const project = projectById(state.modal.projectId);
  if (!project) return "";
  return modalShell("Add BOM line", `${esc(project.name)} · extended cost updates automatically.`,
    `<form data-form="bom-add" data-project="${project.id}" id="modal-form">
      <div class="form-grid">
        <div class="field" style="grid-column:span 2"><label>Part name</label><input class="input" name="part" placeholder="e.g. Harmonic drive HD-17" required /></div>
        <div class="field"><label>Manufacturer</label><input class="input" name="manufacturer" placeholder="Supplier brand" /></div>
        <div class="field"><label>Part number</label><input class="input" name="partNumber" placeholder="SKU / MPN" /></div>
        <div class="field"><label>Quantity</label><input class="input" name="qty" type="number" min="1" step="1" value="1" /></div>
        <div class="field"><label>Unit price (${DB.workspace.currency})</label><input class="input" name="price" type="number" min="0" step="0.01" value="0" /></div>
        <div class="field"><label>Unit</label><select class="select" name="unit"><option>pcs</option><option>set</option><option>m</option><option>kg</option></select></div>
        <div class="field"><label>Supplier</label><select class="select" name="supplier">${DB.suppliers.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join("")}</select></div>
        <div class="field"><label>Status</label><select class="select" name="status"><option value="NEEDED">Needed</option><option value="ORDERED">Ordered</option><option value="RECEIVED">Received</option></select></div>
      </div>
    </form>`,
    `<button class="btn" data-action="close-modal">Cancel</button><button class="btn btn-primary" data-action="submit-modal" data-form="bom-add">${icon("plus", 14)} Add part</button>`);
}

function modalDoc() {
  const project = projectById(state.modal.projectId);
  if (!project) return "";
  return modalShell("New document", `${esc(project.name)} · saved as version 1 with full revision history.`,
    `<form data-form="doc-create" data-project="${project.id}" id="modal-form">
      <div class="field"><label>Title</label><input class="input" name="title" placeholder="e.g. Harness routing guide" required /></div>
      <div class="field"><label>Content (Markdown)</label><textarea class="textarea" name="content" style="min-height:150px;font-family:var(--mono);font-size:11.5px">## Purpose
Describe the document here.

### Notes
- Markdown is supported
- Each save creates a revision</textarea></div>
    </form>`,
    `<button class="btn" data-action="close-modal">Cancel</button><button class="btn btn-primary" data-action="submit-modal" data-form="doc-create">${icon("plus", 14)} Create document</button>`);
}

function modalHandover() {
  const project = projectById(state.modal.projectId);
  if (!project) return "";
  const candidates = DB.projectMembers.filter((m) => m.projectId === project.id && m.userId !== project.leadId);
  return modalShell("Transfer project lead", `${esc(project.name)} · the current lead is ${esc(userById(project.leadId).name)}.`,
    `<form data-form="handover" data-project="${project.id}" id="modal-form">
      <div class="field"><label>New Project Lead</label><select class="select" name="user">${candidates.map((m) => { const u = userById(m.userId); return u ? `<option value="${u.id}">${esc(u.name)} — ${esc(u.title)}</option>` : ""; }).join("")}</select></div>
      <div class="field"><label>Handover note</label><textarea class="textarea" name="note" style="min-height:70px" placeholder="What should the new lead know?">Ownership of tasks, members and documentation moves to the new lead.</textarea></div>
      <div class="demo-hint">${icon("shield", 12)} ${isOwner() ? "As Owner, your approval is immediate." : "The request is sent to the workspace Owner for approval. The current lead keeps control until it is approved."}</div>
    </form>`,
    `<button class="btn" data-action="close-modal">Cancel</button><button class="btn btn-primary" data-action="submit-modal" data-form="handover" ${candidates.length ? "" : "disabled"}>${icon("arrowRight", 14)} ${isOwner() ? "Transfer lead" : "Request handover"}</button>`);
}

function modalInvite() {
  return modalShell("Invite member", "Invitations expire after 14 days. The person joins with the company role you choose.",
    `<form data-form="invite" id="modal-form">
      <div class="field"><label>Work email</label><input class="input" name="email" type="email" placeholder="name@company.com" required /></div>
      <div class="field"><label>Company role</label><select class="select" name="role"><option value="MEMBER">Member — can contribute to assigned projects</option><option value="VIEWER">Viewer — read-only access</option><option value="LEAD">Lead — can run projects</option></select></div>
      <div class="field"><label>Project access</label><select class="select" name="project"><option value="">No project yet</option>${accessibleProjects().filter((p) => !p.archived).map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join("")}</select></div>
    </form>`,
    `<button class="btn" data-action="close-modal">Cancel</button><button class="btn btn-primary" data-action="submit-modal" data-form="invite">${icon("plus", 14)} Send invitation</button>`);
}

function modalArchiveProject() {
  const project = projectById(state.modal.projectId);
  if (!project) return "";
  return modalShell("Archive project", `${esc(project.name)} · ${project.code}`,
    `<p style="font-size:12.5px;color:var(--text-2);line-height:1.6">Archiving keeps every task, BOM line, document and revision. The project becomes read-only and is hidden from active portfolio views. No data is deleted.</p>
    <div class="blocker" style="background:var(--amber-weak);border-color:rgba(245,158,11,.25)">${icon("alert", 14)}<span>Anyone with access can still open the archive. Restoring requires the Project Lead or the Owner.</span></div>`,
    `<button class="btn" data-action="close-modal">Cancel</button><button class="btn btn-danger" data-action="confirm-archive-project" data-project="${project.id}">${icon("archive", 14)} Archive project</button>`);
}

function modalArchiveWorkspace() {
  return modalShell("Archive workspace", `${DB.workspace.name} · Owner action`,
    `<p style="font-size:12.5px;color:var(--text-2);line-height:1.6">Archiving makes the whole workspace read-only. Members keep their access and can read everything, but no edits are accepted until the Owner restores it.</p>
    <div class="detail-list"><div class="detail-row"><span class="dr-label">Projects</span><span class="dr-val">${DB.projects.filter((p) => !p.archived).length} active</span></div><div class="detail-row"><span class="dr-label">Data retention</span><span class="dr-val">Kept indefinitely</span></div><div class="detail-row"><span class="dr-label">Reversible</span><span class="dr-val">Yes, by the Owner</span></div></div>`,
    `<button class="btn" data-action="close-modal">Cancel</button><button class="btn btn-danger" data-action="confirm-archive-workspace">${icon("archive", 14)} Archive workspace</button>`);
}

function modalRestoreDoc() {
  const doc = docById(state.modal.docId);
  if (!doc) return "";
  const rev = (doc.revisions || []).find((r) => r.version === state.modal.version);
  return modalShell("Restore revision", `${esc(doc.title)} · version ${state.modal.version}`,
    `<p style="font-size:12.5px;color:var(--text-2);line-height:1.6">Restoring <b style="color:var(--text)">v${state.modal.version}</b> creates a new version with the older content. Nothing is overwritten or deleted, so you can restore again later.</p>
    ${rev ? `<div class="card" style="padding:12px"><div style="font-size:11px;color:var(--text-3);margin-bottom:4px">${esc(rev.note || "Revision")} · ${fmtDate(rev.at)}</div><div style="font-size:11.5px;color:var(--text-2);max-height:120px;overflow:auto;white-space:pre-wrap">${esc((rev.content || "").slice(0, 400) || "No stored preview for this revision in the demo dataset.")}</div></div>` : ""}`,
    `<button class="btn" data-action="close-modal">Cancel</button><button class="btn btn-primary" data-action="confirm-restore-doc" data-doc="${doc.id}" data-version="${state.modal.version}">${icon("save", 14)} Restore as v${doc.version + 1}</button>`);
}

function currentModal() {
  if (!state.modal) return "";
  const type = state.modal.type;
  if (type === "project") return modalProject(false);
  if (type === "project-edit") return modalProject(true);
  if (type === "task") return modalTask(false);
  if (type === "task-edit") return modalTask(true);
  if (type === "member") return modalMember();
  if (type === "bom") return modalBom();
  if (type === "doc") return modalDoc();
  if (type === "handover") return modalHandover();
  if (type === "invite") return modalInvite();
  if (type === "archive-project") return modalArchiveProject();
  if (type === "archive-workspace") return modalArchiveWorkspace();
  if (type === "restore-doc") return modalRestoreDoc();
  return "";
}
