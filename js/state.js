/* ==========================================================================
   js/state.js — State Management, localStorage Sync & Placement Summary Logic
   ========================================================================== */

let state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(DEFAULT_STATE);
let draggedAppId = null;
let activeNotesAppId = null;

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function resetDemoData() {
  state = structuredClone(DEFAULT_STATE);
  saveState();
  renderAll();
}

function getActiveStudent() {
  return state.students.find(s => s.id === Number(state.activeStudentId)) || state.students[0];
}

function computeStudentPlacementSummary(student) {
  const offers = (student.applications || []).filter(a => a.status === 'OFFER');
  if (offers.length > 0) {
    const bestOffer = offers.reduce((best, cur) => (cur.ctcLpa || 0) > (best.ctcLpa || 0) ? cur : best, offers[0]);
    return {
      status: 'PLACED',
      badge: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
      label: 'Placed',
      company: bestOffer.companyName,
      role: bestOffer.roleTitle,
      ctc: bestOffer.ctcLpa || 0
    };
  }
  const active = (student.applications || []).filter(a => ['APPLIED', 'OA', 'INTERVIEW'].includes(a.status));
  if (active.length > 0) {
    return {
      status: 'IN_PROCESS',
      badge: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
      label: `In Process (${active.length})`,
      company: active[0].companyName,
      role: active[0].roleTitle,
      ctc: null
    };
  }
  return {
    status: 'UNPLACED',
    badge: 'bg-slate-800 text-slate-400 border border-slate-700',
    label: 'Unplaced',
    company: '—',
    role: 'No active drives',
    ctc: null
  };
}
