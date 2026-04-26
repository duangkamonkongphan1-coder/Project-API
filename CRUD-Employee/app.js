const API = 'https://69edb7b9af4ff533142bdddf.mockapi.io/employees';
let allEmployees = [];
let filteredEmployees = [];
let currentView = 'grid';
let deleteTargetId = null;
let editMode = false;

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  createParticles();
  loadEmployees();
});

function createParticles() {
  const container = document.getElementById('bgParticles');
  for (let i = 0; i < 8; i++) {
    const dot = document.createElement('div');
    dot.style.cssText = `
      position:absolute; border-radius:50%; opacity:.04;
      width:${Math.random()*400+100}px; height:${Math.random()*400+100}px;
      background:radial-gradient(circle,${['#6366f1','#8b5cf6','#0ea5e9'][i%3]},transparent);
      left:${Math.random()*100}%; top:${Math.random()*100}%;
      animation:float ${Math.random()*10+15}s ease-in-out infinite alternate;
      transform:translate(-50%,-50%);
    `;
    container.appendChild(dot);
  }
  const style = document.createElement('style');
  style.textContent = '@keyframes float{from{transform:translate(-50%,-50%) scale(1)}to{transform:translate(-50%,-50%) scale(1.2)}}';
  document.head.appendChild(style);
}

// ===== API CALLS =====
async function loadEmployees() {
  try {
    showLoading(true);
    const res = await fetch(API);
    if (!res.ok) throw new Error('Failed to fetch');
    allEmployees = await res.json();
    filteredEmployees = [...allEmployees];
    renderDashboard();
    renderEmployees();
  } catch (e) {
    showToast('ไม่สามารถโหลดข้อมูลได้: ' + e.message, 'error');
  } finally {
    showLoading(false);
  }
}

async function createEmployee(data) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Create failed');
  return res.json();
}

async function updateEmployee(id, data) {
  const res = await fetch(`${API}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Update failed');
  return res.json();
}

async function deleteEmployee(id) {
  const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Delete failed');
  return res.json();
}

// ===== RENDER DASHBOARD =====
function renderDashboard() {
  const total = allEmployees.length;
  document.getElementById('statTotal').textContent = total;
  document.getElementById('totalBadge').textContent = total;

  const today = new Date().toDateString();
  const newToday = allEmployees.filter(e => new Date(e.createdAt).toDateString() === today).length;
  document.getElementById('statNew').textContent = newToday;

  const jobs = [...new Set(allEmployees.map(e => e.job))];
  document.getElementById('statDept').textContent = jobs.length;

  // Recent employees (last 5)
  const recent = [...allEmployees].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
  const recentList = document.getElementById('recentList');
  recentList.innerHTML = recent.map(e => `
    <div class="recent-item">
      <img class="recent-avatar" src="${e.avatar || getDefaultAvatar(e.name)}" alt="${e.name}" onerror="this.src='${getDefaultAvatar(e.name)}'"/>
      <div class="recent-info">
        <div class="recent-name">${e.name}</div>
        <div class="recent-job">${e.job}</div>
      </div>
      <div class="recent-date">${formatDate(e.createdAt)}</div>
    </div>
  `).join('');

  // Jobs distribution
  const jobCount = {};
  allEmployees.forEach(e => { jobCount[e.job] = (jobCount[e.job] || 0) + 1; });
  const jobsSorted = Object.entries(jobCount).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const jobsList = document.getElementById('jobsList');
  jobsList.innerHTML = jobsSorted.map(([job, count]) => `
    <div class="job-item">
      <span class="job-name">${job}</span>
      <span class="job-count">${count} คน</span>
    </div>
  `).join('');

  // Populate filter dropdown
  const filterJob = document.getElementById('filterJob');
  const currentVal = filterJob.value;
  filterJob.innerHTML = '<option value="">ทุกตำแหน่ง</option>';
  jobs.sort().forEach(job => {
    const opt = document.createElement('option');
    opt.value = job;
    opt.textContent = job;
    if (job === currentVal) opt.selected = true;
    filterJob.appendChild(opt);
  });
}

// ===== RENDER EMPLOYEES =====
function renderEmployees() {
  const grid = document.getElementById('employeeGrid');
  const noResults = document.getElementById('noResults');

  if (filteredEmployees.length === 0) {
    grid.innerHTML = '';
    noResults.style.display = 'flex';
    return;
  }
  noResults.style.display = 'none';

  if (currentView === 'grid') {
    grid.innerHTML = filteredEmployees.map((e, i) => `
      <div class="emp-card" style="animation-delay:${i * 0.05}s">
        <div class="emp-card-banner" style="background:${getGradient(e.id)}"></div>
        <div class="emp-card-body">
          <img class="emp-avatar" src="${e.avatar || getDefaultAvatar(e.name)}" alt="${e.name}" onerror="this.src='${getDefaultAvatar(e.name)}'"/>
          <div class="emp-name">${e.name}</div>
          <div class="emp-job">${e.job}</div>
          <div class="emp-phone">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M22 16.92v3a2 2 0 01-2.18 2A19.79 19.79 0 013.09 5.18 2 2 0 015.07 3h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L9.09 10.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92z" stroke="currentColor" stroke-width="1.5"/></svg>
            ${e.phone}
          </div>
          <div class="emp-date">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            ${formatDate(e.createdAt)}
          </div>
          <div class="emp-actions">
            <button class="btn-edit" onclick="openEditModal('${e.id}')">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
              แก้ไข
            </button>
            <button class="btn-del" onclick="openDeleteModal('${e.id}','${escapeHtml(e.name)}')">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M3 6h18M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            </button>
          </div>
        </div>
      </div>
    `).join('');
  } else {
    grid.innerHTML = filteredEmployees.map((e, i) => `
      <div class="emp-card" style="animation-delay:${i * 0.04}s">
        <div class="emp-card-body">
          <img class="emp-avatar" src="${e.avatar || getDefaultAvatar(e.name)}" alt="${e.name}" onerror="this.src='${getDefaultAvatar(e.name)}'"/>
          <div class="emp-info">
            <div class="emp-name">${e.name}</div>
            <div class="emp-job">${e.job}</div>
            <div class="emp-meta">
              <div class="emp-phone">📞 ${e.phone}</div>
              <div class="emp-date">📅 ${formatDate(e.createdAt)}</div>
            </div>
          </div>
          <div class="emp-actions">
            <button class="btn-edit" onclick="openEditModal('${e.id}')">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
              แก้ไข
            </button>
            <button class="btn-del" onclick="openDeleteModal('${e.id}','${escapeHtml(e.name)}')">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M3 6h18M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }
}

// ===== FILTER & SEARCH =====
function filterEmployees() {
  const search = (document.getElementById('filterSearch').value || '').toLowerCase();
  const job = document.getElementById('filterJob').value;
  const sort = document.getElementById('sortBy').value;

  filteredEmployees = allEmployees.filter(e => {
    const matchSearch = !search || e.name.toLowerCase().includes(search) || e.job.toLowerCase().includes(search) || e.phone.toLowerCase().includes(search);
    const matchJob = !job || e.job === job;
    return matchSearch && matchJob;
  });

  filteredEmployees.sort((a, b) => {
    if (sort === 'name') return a.name.localeCompare(b.name);
    if (sort === 'job') return a.job.localeCompare(b.job);
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  renderEmployees();
}

function clearFilter() {
  document.getElementById('filterSearch').value = '';
  document.getElementById('filterJob').value = '';
  filterEmployees();
}

function handleSearch(val) {
  // For topbar search (not used currently - filter bar handles it)
}

// ===== VIEW TOGGLE =====
function setView(view) {
  currentView = view;
  const grid = document.getElementById('employeeGrid');
  document.getElementById('gridViewBtn').classList.toggle('active', view === 'grid');
  document.getElementById('listViewBtn').classList.toggle('active', view === 'list');
  if (view === 'list') {
    grid.classList.add('list-view');
  } else {
    grid.classList.remove('list-view');
  }
  renderEmployees();
}

// ===== SECTION NAV =====
function showSection(section) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  if (section === 'dashboard') {
    document.getElementById('sectionDashboard').classList.add('active');
    document.getElementById('navDashboard').classList.add('active');
    document.getElementById('breadcrumbText').textContent = 'แดชบอร์ด';
    document.getElementById('searchBox').style.display = 'none';
  } else {
    document.getElementById('sectionEmployees').classList.add('active');
    document.getElementById('navEmployees').classList.add('active');
    document.getElementById('breadcrumbText').textContent = 'พนักงานทั้งหมด';
    document.getElementById('searchBox').style.display = 'flex';
  }

  // Close sidebar on mobile
  if (window.innerWidth <= 768) {
    document.getElementById('sidebar').classList.remove('open');
  }
  return false;
}

// ===== SIDEBAR =====
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// ===== MODAL =====
function openAddModal() {
  editMode = false;
  document.getElementById('modalTitle').textContent = 'เพิ่มพนักงานใหม่';
  document.getElementById('submitText').textContent = 'เพิ่มพนักงาน';
  document.getElementById('formId').value = '';
  document.getElementById('employeeForm').reset();
  resetAvatarPreview();
  document.getElementById('modalOverlay').classList.add('open');
  showSection('employees');
}

function openEditModal(id) {
  const emp = allEmployees.find(e => e.id === id);
  if (!emp) return;
  editMode = true;
  document.getElementById('modalTitle').textContent = 'แก้ไขข้อมูลพนักงาน';
  document.getElementById('submitText').textContent = 'บันทึกการแก้ไข';
  document.getElementById('formId').value = emp.id;
  document.getElementById('formName').value = emp.name;
  document.getElementById('formJob').value = emp.job;
  document.getElementById('formPhone').value = emp.phone;
  document.getElementById('formAvatar').value = emp.avatar || '';
  previewAvatar(emp.avatar || '');
  document.getElementById('modalOverlay').classList.add('open');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
}

function handleOverlayClick(e) {
  if (e.target === document.getElementById('modalOverlay')) closeModal();
}

function openDeleteModal(id, name) {
  deleteTargetId = id;
  document.getElementById('deleteEmployeeName').textContent = name;
  document.getElementById('deleteOverlay').classList.add('open');
}

function closeDeleteModal() {
  document.getElementById('deleteOverlay').classList.remove('open');
  deleteTargetId = null;
}

function handleDeleteOverlayClick(e) {
  if (e.target === document.getElementById('deleteOverlay')) closeDeleteModal();
}

// ===== FORM SUBMIT =====
async function handleFormSubmit(e) {
  e.preventDefault();
  if (!validateForm()) return;

  const id = document.getElementById('formId').value;
  const data = {
    name: document.getElementById('formName').value.trim(),
    job: document.getElementById('formJob').value.trim(),
    phone: document.getElementById('formPhone').value.trim(),
    avatar: document.getElementById('formAvatar').value.trim() || `https://ui-avatars.com/api/?name=${encodeURIComponent(document.getElementById('formName').value)}&background=6366f1&color=fff&size=128`
  };

  setSubmitLoading(true);
  try {
    if (editMode) {
      const updated = await updateEmployee(id, data);
      const idx = allEmployees.findIndex(e => e.id === id);
      if (idx !== -1) allEmployees[idx] = updated;
      showToast('✅ แก้ไขข้อมูลสำเร็จ!', 'success');
    } else {
      const created = await createEmployee(data);
      allEmployees.unshift(created);
      showToast('✅ เพิ่มพนักงานสำเร็จ!', 'success');
    }
    filteredEmployees = [...allEmployees];
    renderDashboard();
    renderEmployees();
    closeModal();
  } catch (err) {
    showToast('❌ เกิดข้อผิดพลาด: ' + err.message, 'error');
  } finally {
    setSubmitLoading(false);
  }
}

// ===== DELETE CONFIRM =====
async function confirmDelete() {
  if (!deleteTargetId) return;
  document.getElementById('deleteText').style.display = 'none';
  document.getElementById('deleteSpinner').style.display = 'block';
  document.getElementById('confirmDeleteBtn').disabled = true;

  try {
    await deleteEmployee(deleteTargetId);
    allEmployees = allEmployees.filter(e => e.id !== deleteTargetId);
    filteredEmployees = filteredEmployees.filter(e => e.id !== deleteTargetId);
    renderDashboard();
    renderEmployees();
    showToast('🗑️ ลบข้อมูลพนักงานสำเร็จ!', 'success');
    closeDeleteModal();
  } catch (err) {
    showToast('❌ ลบไม่สำเร็จ: ' + err.message, 'error');
  } finally {
    document.getElementById('deleteText').style.display = 'inline';
    document.getElementById('deleteSpinner').style.display = 'none';
    document.getElementById('confirmDeleteBtn').disabled = false;
  }
}

// ===== VALIDATION =====
function validateForm() {
  let valid = true;
  ['formName', 'formJob', 'formPhone'].forEach(id => {
    const el = document.getElementById(id);
    const errId = 'err' + id.replace('form', '');
    if (!el.value.trim()) {
      el.classList.add('error');
      document.getElementById(errId).textContent = 'กรุณากรอกข้อมูล';
      valid = false;
    }
  });
  return valid;
}

function validateField(el) {
  el.classList.remove('error');
  const errId = 'err' + el.id.replace('form', '');
  const errEl = document.getElementById(errId);
  if (errEl) errEl.textContent = '';
}

// ===== HELPERS =====
function previewAvatar(url) {
  const preview = document.getElementById('avatarPreview');
  if (url) {
    preview.innerHTML = `<img src="${url}" alt="preview" onerror="this.parentElement.innerHTML='<svg width=40 height=40 viewBox=\\'0 0 24 24\\' fill=none><path d=\\'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2\\' stroke=currentColor stroke-width=1.5/><circle cx=12 cy=7 r=4 stroke=currentColor stroke-width=1.5/></svg>'" />`;
  } else {
    resetAvatarPreview();
  }
}

function resetAvatarPreview() {
  document.getElementById('avatarPreview').innerHTML = `<svg width="40" height="40" viewBox="0 0 24 24" fill="none"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="12" cy="7" r="4" stroke="currentColor" stroke-width="1.5"/></svg>`;
}

function setSubmitLoading(loading) {
  document.getElementById('submitText').style.display = loading ? 'none' : 'inline';
  document.getElementById('btnSpinner').style.display = loading ? 'block' : 'none';
  document.getElementById('submitBtn').disabled = loading;
}

function showLoading(show) {
  document.getElementById('loadingSpinner').style.display = show ? 'flex' : 'none';
  document.getElementById('employeeGrid').style.display = show ? 'none' : 'grid';
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' });
}

function getDefaultAvatar(name) {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff&size=128`;
}

function getGradient(id) {
  const gradients = [
    'linear-gradient(135deg,#6366f1,#8b5cf6)',
    'linear-gradient(135deg,#0ea5e9,#6366f1)',
    'linear-gradient(135deg,#10b981,#0ea5e9)',
    'linear-gradient(135deg,#f59e0b,#ef4444)',
    'linear-gradient(135deg,#8b5cf6,#ec4899)',
    'linear-gradient(135deg,#14b8a6,#6366f1)',
  ];
  return gradients[parseInt(id) % gradients.length] || gradients[0];
}

function escapeHtml(str) {
  return str.replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

function showToast(msg, type = 'info') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('fade-out');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
