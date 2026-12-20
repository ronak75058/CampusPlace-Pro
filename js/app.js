/* ==========================================================================
   js/app.js — Theme Switcher, Navigation, Event Handlers & App Initialization
   ========================================================================== */

// Theme Switcher (Dark / Light)
function applyTheme(theme) {
  const isLight = theme === 'light';
  document.body.classList.toggle('light-theme', isLight);
  document.getElementById('theme-icon').textContent = isLight ? '🌙' : '☀️';
  document.getElementById('theme-label').textContent = isLight ? 'Dark' : 'Light';
}

function toggleTheme() {
  const nextTheme = document.body.classList.contains('light-theme') ? 'dark' : 'light';
  localStorage.setItem(THEME_KEY, nextTheme);
  applyTheme(nextTheme);
}

// Navigation
function switchTab(tabName) {
  ['roster', 'profile', 'drives', 'analytics', 'srs'].forEach(t => {
    document.getElementById(`view-${t}`).classList.toggle('hidden', t !== tabName);
    const btn = document.getElementById(`tab-${t}`);
    if (t === tabName) {
      btn.classList.add('bg-indigo-600', 'text-white', 'shadow-md');
      btn.classList.remove('text-slate-400', 'hover:text-white');
    } else {
      btn.classList.remove('bg-indigo-600', 'text-white', 'shadow-md');
      btn.classList.add('text-slate-400', 'hover:text-white');
    }
  });
  if (tabName === 'roster') renderRoster();
  if (tabName === 'profile') renderStudentProfile();
  if (tabName === 'drives') renderDrives();
  if (tabName === 'analytics') renderBatchAnalytics();
}

function switchProfileSubTab(sub) {
  document.getElementById('profile-subview-kanban').classList.toggle('hidden', sub !== 'kanban');
  document.getElementById('profile-subview-resumes').classList.toggle('hidden', sub !== 'resumes');
  document.getElementById('subtab-kanban').className = sub === 'kanban'
    ? 'px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white'
    : 'px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-800';
  document.getElementById('subtab-resumes').className = sub === 'resumes'
    ? 'px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white'
    : 'px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-800';
  if (sub === 'resumes') renderStudentResumes();
}

function selectActiveStudent(studentId, jumpToProfile = false) {
  state.activeStudentId = Number(studentId);
  saveState();
  populateStudentDropdown();
  if (jumpToProfile) {
    switchTab('profile');
  } else {
    renderStudentProfile();
    renderDrives();
  }
}

// CSV Export
function exportRosterCSV() {
  const headers = ['Roll No', 'Name', 'Branch', 'CGPA', 'Status', 'Company', 'Role', 'CTC_LPA'];
  const rows = state.students.map(s => {
    const sum = computeStudentPlacementSummary(s);
    return [s.rollNo, `"${s.name}"`, s.branch, s.cgpa, sum.label, `"${sum.company}"`, `"${sum.role}"`, sum.ctc || 0].join(',');
  });
  const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'college_placement_roster.csv';
  a.click();
}

// Modals & Form Handlers
function openAddStudentModal() { document.getElementById('add-student-modal').classList.remove('hidden'); }
function openAddDriveModal() { document.getElementById('add-drive-modal').classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

function openAddAppModal() {
  const student = getActiveStudent();
  const sel = document.getElementById('app-resume');
  sel.innerHTML = '<option value="">-- Select Resume --</option>' +
    (student.resumes || []).map(r => `<option value="${r.id}">${r.label}</option>`).join('');
  document.getElementById('add-app-modal').classList.remove('hidden');
}

function openNotesModal(appId) {
  activeNotesAppId = appId;
  const student = getActiveStudent();
  const app = student.applications.find(a => a.id === appId);
  document.getElementById('notes-modal-title').textContent = `${app.companyName} — ${app.roleTitle} (${student.name})`;
  renderNotesList(app);
  document.getElementById('notes-modal').classList.remove('hidden');
}

function handleAddStudent(e) {
  e.preventDefault();
  const newId = Date.now();
  state.students.push({
    id: newId,
    rollNo: document.getElementById('stu-roll').value.trim(),
    name: document.getElementById('stu-name').value.trim(),
    branch: document.getElementById('stu-branch').value,
    cgpa: parseFloat(document.getElementById('stu-cgpa').value),
    domain: document.getElementById('stu-domain').value.trim() || 'Software Engineering',
    resumes: [],
    applications: []
  });
  state.activeStudentId = newId;
  saveState();
  e.target.reset();
  closeModal('add-student-modal');
  renderAll();
  switchTab('profile');
}

function openEditStudentModal(studentId) {
  const student = state.students.find(s => s.id === Number(studentId)) || getActiveStudent();
  document.getElementById('edit-stu-id').value = student.id;
  document.getElementById('edit-stu-roll').value = student.rollNo;
  document.getElementById('edit-stu-name').value = student.name;
  document.getElementById('edit-stu-branch').value = student.branch;
  document.getElementById('edit-stu-cgpa').value = student.cgpa;
  document.getElementById('edit-stu-domain').value = student.domain || '';
  document.getElementById('edit-student-modal').classList.remove('hidden');
}

function handleEditStudent(e) {
  e.preventDefault();
  const id = Number(document.getElementById('edit-stu-id').value);
  const student = state.students.find(s => s.id === id);
  if (!student) return;

  student.rollNo = document.getElementById('edit-stu-roll').value.trim();
  student.name = document.getElementById('edit-stu-name').value.trim();
  student.branch = document.getElementById('edit-stu-branch').value;
  student.cgpa = parseFloat(document.getElementById('edit-stu-cgpa').value);
  student.domain = document.getElementById('edit-stu-domain').value.trim() || 'Software Engineering';

  saveState();
  closeModal('edit-student-modal');
  renderAll();
}

function openEditCtcModal(studentId) {
  const student = state.students.find(s => s.id === Number(studentId));
  if (!student) return;

  const offers = (student.applications || []).filter(a => a.status === 'OFFER');
  const bestOffer = offers.length
    ? offers.reduce((best, cur) => (cur.ctcLpa || 0) > (best.ctcLpa || 0) ? cur : best, offers[0])
    : null;

  document.getElementById('edit-ctc-student-id').value = student.id;
  document.getElementById('edit-ctc-app-id').value = bestOffer ? bestOffer.id : '';
  document.getElementById('edit-ctc-subtitle').textContent = `${student.name} (${student.rollNo} • ${student.branch})`;
  document.getElementById('edit-ctc-company').value = bestOffer ? bestOffer.companyName : '';
  document.getElementById('edit-ctc-role').value = bestOffer ? bestOffer.roleTitle : '';
  document.getElementById('edit-ctc-value').value = bestOffer && bestOffer.ctcLpa ? bestOffer.ctcLpa : '';

  document.getElementById('edit-ctc-modal').classList.remove('hidden');
}

function handleEditCtc(e) {
  e.preventDefault();
  const studentId = Number(document.getElementById('edit-ctc-student-id').value);
  const appId = document.getElementById('edit-ctc-app-id').value;
  const student = state.students.find(s => s.id === studentId);
  if (!student) return;

  const companyName = document.getElementById('edit-ctc-company').value.trim();
  const roleTitle = document.getElementById('edit-ctc-role').value.trim();
  const ctcLpa = parseFloat(document.getElementById('edit-ctc-value').value);

  if (appId) {
    const existingOffer = student.applications.find(a => a.id === Number(appId));
    if (existingOffer) {
      existingOffer.companyName = companyName;
      existingOffer.roleTitle = roleTitle;
      existingOffer.ctcLpa = ctcLpa;
    }
  } else {
    student.applications = student.applications || [];
    student.applications.unshift({
      id: Date.now(),
      companyName,
      roleTitle,
      ctcLpa,
      location: 'Campus',
      status: 'OFFER',
      portalSource: 'Campus Drive',
      resumeId: (student.resumes && student.resumes[0]) ? student.resumes[0].id : null,
      notes: []
    });
  }

  saveState();
  closeModal('edit-ctc-modal');
  renderAll();
}

function handleCreateApp(e) {
  e.preventDefault();
  const student = getActiveStudent();
  student.applications.unshift({
    id: Date.now(),
    companyName: document.getElementById('app-company').value.trim(),
    roleTitle: document.getElementById('app-role').value.trim(),
    ctcLpa: parseFloat(document.getElementById('app-ctc').value) || null,
    location: document.getElementById('app-location').value.trim(),
    status: document.getElementById('app-status').value,
    portalSource: document.getElementById('app-source').value.trim(),
    resumeId: document.getElementById('app-resume').value ? Number(document.getElementById('app-resume').value) : null,
    notes: []
  });
  saveState();
  e.target.reset();
  closeModal('add-app-modal');
  renderAll();
}

function deleteStudentApp(appId) {
  const student = getActiveStudent();
  student.applications = student.applications.filter(a => a.id !== appId);
  saveState();
  renderAll();
}

function handleAddNote(e) {
  e.preventDefault();
  const student = getActiveStudent();
  const app = student.applications.find(a => a.id === activeNotesAppId);
  if (!app) return;
  app.notes = app.notes || [];
  app.notes.unshift({
    id: Date.now(),
    roundName: document.getElementById('note-round').value.trim(),
    outcome: document.getElementById('note-outcome').value.trim(),
    selfRating: Number(document.getElementById('note-rating').value),
    questionsAsked: document.getElementById('note-questions').value.trim(),
    roundDate: new Date().toISOString().slice(0, 10)
  });
  saveState();
  e.target.reset();
  renderNotesList(app);
  renderStudentKanban();
}

function handleAddResume(e) {
  e.preventDefault();
  const student = getActiveStudent();
  student.resumes = student.resumes || [];
  student.resumes.push({
    id: Date.now(),
    label: document.getElementById('res-label').value.trim(),
    targetRole: document.getElementById('res-role').value.trim(),
    skills: document.getElementById('res-skills').value.trim(),
    fileUrl: document.getElementById('res-url').value.trim()
  });
  saveState();
  e.target.reset();
  renderStudentResumes();
}

function applyToDrive(driveId) {
  const student = getActiveStudent();
  const drive = state.drives.find(d => d.id === driveId);
  if (!drive) return;
  student.applications.unshift({
    id: Date.now(),
    companyName: drive.companyName,
    roleTitle: drive.roleTitle,
    ctcLpa: drive.ctcLpa,
    location: drive.location || 'On-Campus',
    status: 'APPLIED',
    portalSource: 'Campus Drive',
    resumeId: (student.resumes && student.resumes[0]) ? student.resumes[0].id : null,
    notes: []
  });
  saveState();
  renderAll();
  switchTab('profile');
}

function handleAddDrive(e) {
  e.preventDefault();
  state.drives.unshift({
    id: Date.now(),
    companyName: document.getElementById('drv-company').value.trim(),
    roleTitle: document.getElementById('drv-role').value.trim(),
    ctcLpa: parseFloat(document.getElementById('drv-ctc').value),
    minCgpa: parseFloat(document.getElementById('drv-cgpa').value),
    branches: document.getElementById('drv-branches').value.split(',').map(b => b.trim().toUpperCase()),
    location: 'Campus Drive',
    driveDate: document.getElementById('drv-date').value
  });
  saveState();
  e.target.reset();
  closeModal('add-drive-modal');
  renderDrives();
}

function renderAll() {
  populateStudentDropdown();
  renderRoster();
  renderStudentProfile();
  renderDrives();
  renderBatchAnalytics();
}

// Boot Application
applyTheme(localStorage.getItem(THEME_KEY) || 'dark');
renderAll();
switchTab('roster');
