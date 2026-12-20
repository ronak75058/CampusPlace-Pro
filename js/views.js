/* ==========================================================================
   js/views.js — UI Rendering for Roster, Student Profile, Drives & Analytics
   ========================================================================== */

function populateStudentDropdown() {
  const sel = document.getElementById('global-student-select');
  sel.innerHTML = state.students.map(s =>
    `<option value="${s.id}" ${s.id === Number(state.activeStudentId) ? 'selected' : ''}>${s.name} (${s.branch})</option>`
  ).join('');
}

// 1. COLLEGE ROSTER RENDERING
function renderRoster() {
  const q = document.getElementById('roster-search').value.trim().toLowerCase();
  const branchFilter = document.getElementById('roster-branch-filter').value;
  const statusFilter = document.getElementById('roster-status-filter').value;

  const summaries = state.students.map(s => ({ student: s, summary: computeStudentPlacementSummary(s) }));
  const placedList = summaries.filter(x => x.summary.status === 'PLACED');
  const placementPct = summaries.length ? ((placedList.length / summaries.length) * 100).toFixed(1) : '0.0';
  const ctcs = placedList.map(x => x.summary.ctc).filter(Boolean);
  const maxCtc = ctcs.length ? Math.max(...ctcs).toFixed(2) : '0.00';
  const avgCtc = ctcs.length ? (ctcs.reduce((a, b) => a + b, 0) / ctcs.length).toFixed(2) : '0.00';

  document.getElementById('roster-kpi-cards').innerHTML = `
    <div class="glass-card p-5 rounded-2xl">
      <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Registered Students</p>
      <p class="text-3xl font-extrabold text-white mt-1.5">${summaries.length}</p>
      <p class="text-xs text-indigo-400 mt-1">Across ${new Set(state.students.map(s => s.branch)).size} Departments</p>
    </div>
    <div class="glass-card p-5 rounded-2xl">
      <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Students Placed</p>
      <p class="text-3xl font-extrabold text-emerald-400 mt-1.5">${placedList.length} <span class="text-base font-bold text-slate-400">(${placementPct}%)</span></p>
      <p class="text-xs text-emerald-300/80 mt-1">Auto-synced with student offers</p>
    </div>
    <div class="glass-card p-5 rounded-2xl">
      <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Highest Batch CTC</p>
      <p class="text-3xl font-extrabold text-cyan-300 mt-1.5">₹${maxCtc} <span class="text-sm font-bold">LPA</span></p>
      <p class="text-xs text-slate-400 mt-1">Top campus/off-campus offer</p>
    </div>
    <div class="glass-card p-5 rounded-2xl">
      <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Average Offered CTC</p>
      <p class="text-3xl font-extrabold text-purple-300 mt-1.5">₹${avgCtc} <span class="text-sm font-bold">LPA</span></p>
      <p class="text-xs text-slate-400 mt-1">Mean across placed students</p>
    </div>
  `;

  const filtered = summaries.filter(({ student, summary }) => {
    const matchesBranch = branchFilter === 'ALL' || student.branch === branchFilter;
    const matchesStatus = statusFilter === 'ALL' || summary.status === statusFilter;
    const matchesQuery = !q ||
      student.name.toLowerCase().includes(q) ||
      student.rollNo.toLowerCase().includes(q) ||
      summary.company.toLowerCase().includes(q);
    return matchesBranch && matchesStatus && matchesQuery;
  });

  const tbody = document.getElementById('roster-table-body');
  tbody.innerHTML = filtered.map(({ student, summary }) => `
    <tr class="hover:bg-slate-900/60 transition">
      <td class="py-3.5 px-4 font-mono-code text-xs text-slate-400">${student.rollNo}</td>
      <td class="py-3.5 px-4">
        <div class="font-bold text-white">${student.name}</div>
        <div class="text-[11px] text-slate-400">${student.domain || 'Computer Science'}</div>
      </td>
      <td class="py-3.5 px-4"><span class="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-300 border border-indigo-500/20">${student.branch}</span></td>
      <td class="py-3.5 px-4 font-bold text-slate-200">${student.cgpa.toFixed(2)}</td>
      <td class="py-3.5 px-4"><span class="text-xs font-bold px-2.5 py-1 rounded-full ${summary.badge}">${summary.label}</span></td>
      <td class="py-3.5 px-4">
        <div class="font-semibold text-slate-200">${summary.company}</div>
        <div class="text-[11px] text-slate-400">${summary.role}</div>
      </td>
      <td class="py-3.5 px-4 text-right">
        <div class="inline-flex items-center justify-end gap-2">
          <span class="font-extrabold ${summary.ctc ? 'text-emerald-400' : 'text-slate-500'}">
            ${summary.ctc ? `₹${summary.ctc} LPA` : '—'}
          </span>
          <button onclick="openEditCtcModal(${student.id})" title="Edit Offer CTC"
            class="bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 px-2 py-1 rounded-lg text-[11px] font-bold transition">
            Edit CTC
          </button>
        </div>
      </td>
      <td class="py-3.5 px-4 text-center">
        <div class="inline-flex items-center gap-1.5">
          <button onclick="openEditStudentModal(${student.id})"
            class="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-2.5 py-1.5 rounded-xl text-xs font-bold transition">
            Edit
          </button>
          <button onclick="selectActiveStudent(${student.id}, true)"
            class="bg-indigo-600/25 hover:bg-indigo-600 text-indigo-200 hover:text-white border border-indigo-500/30 px-3 py-1.5 rounded-xl text-xs font-bold transition">
            Open Profile →
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

// 2. PERSONAL STUDENT PROFILE, KANBAN & RESUMES
function renderStudentProfile() {
  const student = getActiveStudent();
  const summary = computeStudentPlacementSummary(student);
  const totalApps = student.applications.length;
  const offersCount = student.applications.filter(a => a.status === 'OFFER').length;

  document.getElementById('student-profile-banner').innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-6">
      <div class="flex items-center gap-4">
        <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center text-2xl font-extrabold text-white shadow-lg">
          ${student.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
        </div>
        <div>
          <div class="flex flex-wrap items-center gap-2.5">
            <h2 class="text-xl font-extrabold text-white">${student.name}</h2>
            <span class="font-mono-code text-xs bg-slate-900 text-cyan-300 px-2.5 py-0.5 rounded-lg border border-slate-700">${student.rollNo}</span>
            <span class="text-xs font-bold px-2.5 py-0.5 rounded-full ${summary.badge}">${summary.label}</span>
          </div>
          <p class="text-xs text-slate-300 mt-1.5">
            Branch: <strong class="text-white">${student.branch}</strong> • CGPA: <strong class="text-emerald-400">${student.cgpa.toFixed(2)}</strong> • Focus: <strong class="text-indigo-300">${student.domain || 'General'}</strong>
          </p>
        </div>
      </div>

      <div class="flex items-center gap-4">
        <div class="bg-slate-900/90 border border-slate-800 px-4 py-2.5 rounded-xl text-center">
          <div class="text-[10px] uppercase text-slate-400 font-bold">Applications</div>
          <div class="text-lg font-extrabold text-white">${totalApps}</div>
        </div>
        <div class="bg-slate-900/90 border border-slate-800 px-4 py-2.5 rounded-xl text-center">
          <div class="text-[10px] uppercase text-slate-400 font-bold">Offers</div>
          <div class="text-lg font-extrabold text-emerald-400">${offersCount}</div>
        </div>
        <div class="bg-slate-900/90 border border-slate-800 px-4 py-2.5 rounded-xl text-center">
          <div class="text-[10px] uppercase text-slate-400 font-bold">Best Package</div>
          <div class="text-lg font-extrabold text-cyan-300">${summary.ctc ? `₹${summary.ctc} LPA` : '—'}</div>
        </div>
      </div>
    </div>
  `;

  renderStudentKanban();
  renderStudentResumes();
}

function renderStudentKanban() {
  const student = getActiveStudent();
  const query = document.getElementById('app-search-input').value.trim().toLowerCase();
  const board = document.getElementById('kanban-board');
  board.innerHTML = '';

  STAGES.forEach(stage => {
    const apps = student.applications.filter(a =>
      a.status === stage.key &&
      (a.companyName.toLowerCase().includes(query) || a.roleTitle.toLowerCase().includes(query))
    );

    const col = document.createElement('div');
    col.className = `kanban-col glass-panel rounded-2xl border-t-4 ${stage.border} p-3 flex flex-col gap-3`;
    col.ondragover = (e) => { e.preventDefault(); col.classList.add('drag-over'); };
    col.ondragleave = () => col.classList.remove('drag-over');
    col.ondrop = () => {
      col.classList.remove('drag-over');
      if (draggedAppId !== null) {
        const target = student.applications.find(a => a.id === draggedAppId);
        if (target) {
          target.status = stage.key;
          saveState();
          renderAll();
        }
        draggedAppId = null;
      }
    };

    col.innerHTML = `
      <div class="flex items-center justify-between px-1">
        <span class="text-xs font-extrabold uppercase tracking-wider text-slate-200">${stage.label}</span>
        <span class="text-xs font-bold px-2 py-0.5 rounded-full ${stage.badge}">${apps.length}</span>
      </div>
    `;

    apps.forEach(app => {
      const res = (student.resumes || []).find(r => r.id === Number(app.resumeId));
      const card = document.createElement('div');
      card.draggable = true;
      card.className = 'glass-card p-3.5 rounded-xl cursor-grab active:cursor-grabbing space-y-2';
      card.ondragstart = () => { draggedAppId = app.id; };

      card.innerHTML = `
        <div class="flex justify-between items-start gap-2">
          <h4 class="font-extrabold text-sm text-white leading-tight">${app.companyName}</h4>
          <button onclick="deleteStudentApp(${app.id})" title="Remove" class="text-slate-500 hover:text-rose-400 text-sm font-bold leading-none">&times;</button>
        </div>
        <p class="text-xs text-slate-300">${app.roleTitle}</p>
        <div class="flex flex-wrap gap-1.5 text-[11px]">
          ${app.ctcLpa ? `<span class="bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded-md">₹${app.ctcLpa} LPA</span>` : ''}
          ${app.location ? `<span class="bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md">${app.location}</span>` : ''}
          ${app.portalSource ? `<span class="bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-md">${app.portalSource}</span>` : ''}
        </div>
        ${res ? `<p class="text-[11px] text-cyan-300 truncate">📄 ${res.label}</p>` : ''}
        <button onclick="openNotesModal(${app.id})" class="w-full mt-1 bg-slate-900/90 hover:bg-indigo-600 text-slate-300 hover:text-white border border-slate-700/80 py-1.5 rounded-lg text-[11px] font-bold transition">
          📝 Interview Notes (${(app.notes || []).length})
        </button>
      `;
      col.appendChild(card);
    });

    board.appendChild(col);
  });
}

function renderNotesList(app) {
  const list = document.getElementById('notes-list');
  if (!app.notes || app.notes.length === 0) {
    list.innerHTML = '<p class="text-xs text-slate-400 text-center py-4">No interview notes logged yet for this application.</p>';
    return;
  }
  list.innerHTML = app.notes.map(n => `
    <div class="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-1.5">
      <div class="flex justify-between items-center">
        <span class="font-bold text-sm text-white">${n.roundName}</span>
        <div class="flex items-center gap-2 text-xs">
          <span class="bg-indigo-500/20 text-indigo-300 font-bold px-2.5 py-0.5 rounded-full">${n.outcome}</span>
          <span class="text-amber-400 font-extrabold">★ ${n.selfRating}/5</span>
        </div>
      </div>
      <p class="text-[11px] text-slate-500">${n.roundDate}</p>
      <p class="text-xs text-slate-300 whitespace-pre-line pt-1">${n.questionsAsked}</p>
    </div>
  `).join('');
}

function renderStudentResumes() {
  const student = getActiveStudent();
  const list = document.getElementById('student-resume-list');
  list.innerHTML = (student.resumes || []).map(r => {
    const linked = student.applications.filter(a => Number(a.resumeId) === r.id);
    const shortlisted = linked.filter(a => ['OA', 'INTERVIEW', 'OFFER'].includes(a.status)).length;
    const rate = linked.length ? Math.round((shortlisted / linked.length) * 100) : 0;
    return `
      <div class="glass-card p-5 rounded-2xl flex flex-wrap justify-between items-center gap-4">
        <div class="space-y-1">
          <div class="flex items-center gap-2">
            <h4 class="font-bold text-sm text-white">${r.label}</h4>
            <span class="text-[11px] bg-cyan-500/20 text-cyan-300 font-bold px-2 py-0.5 rounded-md">${r.targetRole}</span>
          </div>
          <p class="text-xs text-slate-400">${r.skills || ''}</p>
          <p class="text-xs text-slate-300 pt-1">Applied: <strong>${linked.length}</strong> • Shortlist Conversion: <strong class="text-emerald-400">${rate}%</strong></p>
        </div>
        ${r.fileUrl ? `<a href="${r.fileUrl}" target="_blank" class="bg-slate-800 hover:bg-indigo-600 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition">Open PDF ↗</a>` : ''}
      </div>
    `;
  }).join('');
}

// 3. CAMPUS DRIVES RENDERING
function renderDrives() {
  const student = getActiveStudent();
  const grid = document.getElementById('drives-grid');

  grid.innerHTML = state.drives.map(d => {
    const cgpaOk = student.cgpa >= d.minCgpa;
    const branchOk = d.branches.includes(student.branch);
    const eligible = cgpaOk && branchOk;
    const alreadyApplied = student.applications.some(a => a.companyName.toLowerCase() === d.companyName.toLowerCase());

    return `
      <div class="glass-card p-6 rounded-2xl flex flex-col justify-between space-y-4">
        <div class="space-y-2.5">
          <div class="flex justify-between items-start gap-2">
            <div>
              <h3 class="text-lg font-extrabold text-white">${d.companyName}</h3>
              <p class="text-xs text-indigo-300 font-semibold">${d.roleTitle}</p>
            </div>
            <span class="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-extrabold text-xs px-3 py-1 rounded-xl">
              ₹${d.ctcLpa} LPA
            </span>
          </div>

          <div class="text-xs text-slate-300 space-y-1 pt-2 border-t border-slate-800">
            <p>📅 Drive Date: <strong class="text-white">${d.driveDate}</strong></p>
            <p>🎓 Min CGPA: <strong class="${cgpaOk ? 'text-emerald-400' : 'text-rose-400'}">${d.minCgpa}</strong> (Your CGPA: ${student.cgpa})</p>
            <p>🏛️ Branches: <strong class="${branchOk ? 'text-cyan-300' : 'text-rose-400'}">${d.branches.join(', ')}</strong></p>
          </div>
        </div>

        <div class="pt-2">
          ${alreadyApplied
            ? `<button disabled class="w-full bg-slate-800 text-emerald-400 border border-emerald-500/30 py-2.5 rounded-xl text-xs font-bold">✓ Already in ${student.name}'s Pipeline</button>`
            : eligible
              ? `<button onclick="applyToDrive(${d.id})" class="w-full bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white py-2.5 rounded-xl text-xs font-bold shadow-lg">⚡ 1-Click Apply as ${student.name}</button>`
              : `<button disabled class="w-full bg-rose-950/60 text-rose-300 border border-rose-500/30 py-2.5 rounded-xl text-xs font-bold">✕ Not Eligible (${!cgpaOk ? 'CGPA < ' + d.minCgpa : 'Branch Restricted'})</button>`
          }
        </div>
      </div>
    `;
  }).join('');
}

// 4. BATCH ANALYTICS RENDERING
function renderBatchAnalytics() {
  const allApps = state.students.flatMap(s => s.applications || []);
  const placedSummaries = state.students.map(s => ({ student: s, sum: computeStudentPlacementSummary(s) })).filter(x => x.sum.status === 'PLACED');
  const totalOffers = allApps.filter(a => a.status === 'OFFER').length;
  const shortlistCount = allApps.filter(a => ['OA', 'INTERVIEW', 'OFFER'].includes(a.status)).length;
  const shortlistPct = allApps.length ? ((shortlistCount / allApps.length) * 100).toFixed(1) : '0.0';

  document.getElementById('analytics-kpis').innerHTML = `
    <div class="glass-card p-5 rounded-2xl">
      <p class="text-[11px] font-bold uppercase text-slate-400">Total Batch Applications</p>
      <p class="text-3xl font-extrabold text-white mt-1">${allApps.length}</p>
    </div>
    <div class="glass-card p-5 rounded-2xl">
      <p class="text-[11px] font-bold uppercase text-slate-400">Batch Shortlist Rate</p>
      <p class="text-3xl font-extrabold text-indigo-400 mt-1">${shortlistPct}%</p>
    </div>
    <div class="glass-card p-5 rounded-2xl">
      <p class="text-[11px] font-bold uppercase text-slate-400">Total Offers Rolled Out</p>
      <p class="text-3xl font-extrabold text-emerald-400 mt-1">${totalOffers}</p>
    </div>
    <div class="glass-card p-5 rounded-2xl">
      <p class="text-[11px] font-bold uppercase text-slate-400">Active Campus Drives</p>
      <p class="text-3xl font-extrabold text-cyan-300 mt-1">${state.drives.length}</p>
    </div>
  `;

  const branches = [...new Set(state.students.map(s => s.branch))];
  document.getElementById('branch-chart').innerHTML = branches.map(br => {
    const brStudents = state.students.filter(s => s.branch === br);
    const brPlaced = brStudents.filter(s => computeStudentPlacementSummary(s).status === 'PLACED').length;
    const pct = brStudents.length ? Math.round((brPlaced / brStudents.length) * 100) : 0;
    return `
      <div>
        <div class="flex justify-between text-xs font-bold mb-1.5">
          <span class="text-slate-200">${br} <span class="text-slate-400 font-normal">(${brPlaced}/${brStudents.length} placed)</span></span>
          <span class="text-emerald-400">${pct}%</span>
        </div>
        <div class="w-full bg-slate-900 h-3 rounded-full overflow-hidden border border-slate-800">
          <div class="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full rounded-full" style="width: ${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');

  document.getElementById('batch-funnel-chart').innerHTML = STAGES.map(st => {
    const cnt = allApps.filter(a => a.status === st.key).length;
    const pct = allApps.length ? Math.round((cnt / allApps.length) * 100) : 0;
    return `
      <div>
        <div class="flex justify-between text-xs font-bold mb-1.5">
          <span class="text-slate-200">${st.label}</span>
          <span class="text-cyan-300">${cnt} (${pct}%)</span>
        </div>
        <div class="w-full bg-slate-900 h-3 rounded-full overflow-hidden border border-slate-800">
          <div class="bg-gradient-to-r from-purple-500 to-cyan-400 h-full rounded-full" style="width: ${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');

  const sortedOffers = [...placedSummaries].sort((a, b) => (b.sum.ctc || 0) - (a.sum.ctc || 0));
  document.getElementById('leaderboard-table').innerHTML = `
    <table class="w-full text-left border-collapse text-sm">
      <thead>
        <tr class="border-b border-slate-800 text-[11px] uppercase text-slate-400">
          <th class="py-2.5 px-3">Student</th>
          <th class="py-2.5 px-3">Branch</th>
          <th class="py-2.5 px-3">Company</th>
          <th class="py-2.5 px-3">Role</th>
          <th class="py-2.5 px-3 text-right">Package</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-800/70">
        ${sortedOffers.map(({ student, sum }) => `
          <tr>
            <td class="py-2.5 px-3 font-bold text-white">${student.name}</td>
            <td class="py-2.5 px-3 text-xs text-indigo-300 font-bold">${student.branch}</td>
            <td class="py-2.5 px-3 font-semibold text-slate-200">${sum.company}</td>
            <td class="py-2.5 px-3 text-xs text-slate-400">${sum.role}</td>
            <td class="py-2.5 px-3 text-right font-extrabold text-emerald-400">₹${sum.ctc} LPA</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}
