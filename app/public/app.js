(() => {
  const API = 'http://localhost:3000/api/products';
  let allProducts = [];
  let editingId = null;

  // DOM refs
  const tbody        = document.getElementById('tbody');
  const modal        = document.getElementById('modal');
  const modalTitle   = document.getElementById('modal-title');
  const form         = document.getElementById('product-form');
  const editIdInput  = document.getElementById('edit-id');
  const fName        = document.getElementById('f-name');
  const fDesc        = document.getElementById('f-desc');
  const fPrice       = document.getElementById('f-price');
  const fStock       = document.getElementById('f-stock');
  const searchInput  = document.getElementById('search');
  const connStatus   = document.getElementById('conn-status');
  const toast        = document.getElementById('toast');
  const btnSave      = document.getElementById('btn-save');
  const statTotal    = document.getElementById('stat-total');
  const statValue    = document.getElementById('stat-value');
  const statInstock  = document.getElementById('stat-instock');
  const statOutstock = document.getElementById('stat-outstock');

  // ─── TOAST ───────────────────────────────────────────
  let toastTimer;
  function showToast(msg, type = 'ok') {
    clearTimeout(toastTimer);
    toast.textContent = msg;
    toast.className = `toast show ${type}`;
    toastTimer = setTimeout(() => { toast.className = 'toast'; }, 3200);
  }

  // ─── FORMAT ──────────────────────────────────────────
  function fmt(n) {
    return '฿' + Number(n).toLocaleString('th-TH', { minimumFractionDigits: 2 });
  }

  // ─── CONNECTION STATUS ────────────────────────────────
  function setConnStatus(state) {
    const map = {
      loading: { dot: 'dot-yellow', text: 'กำลังเชื่อมต่อ...' },
      ok:      { dot: 'dot-green',  text: 'เชื่อมต่อแล้ว ✓' },
      err:     { dot: 'dot-red',    text: 'ไม่สามารถเชื่อมต่อได้' },
    };
    const { dot, text } = map[state] || map.err;
    connStatus.innerHTML = `<span class="dot ${dot}"></span> ${text}`;
  }

  // ─── STATS ───────────────────────────────────────────
  function updateStats(products) {
    statTotal.textContent    = products.length;
    const totalVal = products.reduce((s, p) => s + Number(p.price) * Number(p.stock), 0);
    statValue.textContent    = fmt(totalVal);
    statInstock.textContent  = products.filter(p => Number(p.stock) > 0).length;
    statOutstock.textContent = products.filter(p => Number(p.stock) === 0).length;
  }

  // ─── RENDER TABLE ────────────────────────────────────
  function renderTable(products) {
    if (!products.length) {
      tbody.innerHTML = `<tr><td colspan="7" class="empty-row">ไม่พบสินค้า</td></tr>`;
      return;
    }

    tbody.innerHTML = products.map(p => {
      const stock = Number(p.stock);
      const badge = stock === 0
        ? `<span class="badge badge-out">หมดสต็อก</span>`
        : stock <= 10
          ? `<span class="badge badge-low">ใกล้หมด</span>`
          : `<span class="badge badge-in">มีสต็อก</span>`;

      const desc = p.description
        ? `<div class="td-desc">${escHtml(p.description)}</div>` : '';

      return `
        <tr data-id="${p.id}">
          <td style="color:#475569;font-size:0.78rem">#${p.id}</td>
          <td>
            <div class="td-name">${escHtml(p.name)}</div>
            ${desc}
          </td>
          <td>${p.description ? escHtml(p.description).substring(0,40) : '<span style="color:#475569">—</span>'}</td>
          <td class="td-price">${fmt(p.price)}</td>
          <td class="td-stock" style="color:${stock===0?'#f87171':stock<=10?'#fbbf24':'#34d399'}">${stock}</td>
          <td>${badge}</td>
          <td>
            <div class="action-btns">
              <button class="btn-edit" onclick="openEdit(${p.id})">✏️ แก้ไข</button>
              <button class="btn-del"  onclick="delProduct(${p.id})">🗑️ ลบ</button>
            </div>
          </td>
        </tr>`;
    }).join('');
  }

  function escHtml(str) {
    return String(str)
      .replace(/&/g,'&amp;')
      .replace(/</g,'&lt;')
      .replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;');
  }

  // ─── FETCH ALL ───────────────────────────────────────
  async function fetchAll() {
    setConnStatus('loading');
    tbody.innerHTML = `<tr><td colspan="7" class="empty-row">กำลังโหลด...</td></tr>`;
    try {
      const res  = await fetch(API);
      const data = await res.json();
      if (data.success) {
        allProducts = data.data;
        renderTable(allProducts);
        updateStats(allProducts);
        setConnStatus('ok');
      } else {
        throw new Error(data.message);
      }
    } catch (e) {
      setConnStatus('err');
      tbody.innerHTML = `<tr><td colspan="7" class="empty-row" style="color:#f87171">❌ ไม่สามารถโหลดข้อมูลได้ — ${e.message}</td></tr>`;
    }
  }

  // ─── SEARCH ──────────────────────────────────────────
  searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    const filtered = allProducts.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q) ||
      String(p.id).includes(q)
    );
    renderTable(filtered);
  });

  // ─── MODAL HELPERS ───────────────────────────────────
  function openModal() { modal.classList.add('open'); fName.focus(); }
  function closeModal()  { modal.classList.remove('open'); form.reset(); editingId = null; }
  window.closeModalOutside = (e) => { if (e.target === modal) closeModal(); };
  window.closeModal = closeModal;

  document.getElementById('btn-open-add').addEventListener('click', () => {
    editingId = null;
    modalTitle.textContent = '➕ เพิ่มสินค้าใหม่';
    btnSave.textContent = '💾 บันทึก';
    form.reset();
    openModal();
  });

  // ─── EDIT PRODUCT ────────────────────────────────────
  window.openEdit = (id) => {
    const p = allProducts.find(x => x.id === id);
    if (!p) return;
    editingId = id;
    modalTitle.textContent = '✏️ แก้ไขสินค้า';
    btnSave.textContent = '💾 อัปเดต';
    fName.value  = p.name;
    fDesc.value  = p.description || '';
    fPrice.value = p.price;
    fStock.value = p.stock;
    openModal();
  };

  // ─── DELETE PRODUCT ──────────────────────────────────
  window.delProduct = async (id) => {
    const p = allProducts.find(x => x.id === id);
    if (!p) return;
    if (!confirm(`ต้องการลบ "${p.name}" ออกจากระบบ?`)) return;
    try {
      const res  = await fetch(`${API}/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast(`🗑️ ลบ "${p.name}" สำเร็จ`);
        fetchAll();
      } else {
        showToast(data.message, 'err');
      }
    } catch (e) {
      showToast('เกิดข้อผิดพลาด: ' + e.message, 'err');
    }
  };

  // ─── FORM SUBMIT (ADD / EDIT) ────────────────────────
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      name:        fName.value.trim(),
      description: fDesc.value.trim(),
      price:       parseFloat(fPrice.value) || 0,
      stock:       parseInt(fStock.value)   || 0,
    };

    if (!payload.name) { showToast('กรุณากรอกชื่อสินค้า', 'err'); return; }

    btnSave.disabled = true;
    btnSave.textContent = '⏳ กำลังบันทึก...';

    try {
      const url    = editingId ? `${API}/${editingId}` : API;
      const method = editingId ? 'PUT' : 'POST';
      const res    = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.success) {
        showToast(editingId ? `✅ อัปเดต "${payload.name}" สำเร็จ` : `✅ เพิ่ม "${payload.name}" สำเร็จ`);
        closeModal();
        fetchAll();
      } else {
        showToast(data.message || 'เกิดข้อผิดพลาด', 'err');
      }
    } catch (err) {
      showToast('ไม่สามารถเชื่อมต่อ Server ได้', 'err');
    } finally {
      btnSave.disabled = false;
      btnSave.textContent = editingId ? '💾 อัปเดต' : '💾 บันทึก';
    }
  });

  // ─── INIT ────────────────────────────────────────────
  fetchAll();

})();
