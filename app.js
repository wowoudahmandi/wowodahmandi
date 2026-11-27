const KEYS = {
  ITEMS: 'campussupply_v2_items',
  REQUESTS: 'campussupply_v2_requests',
  LOGS: 'campussupply_v2_logs',
  USER: 'campussupply_v2_user'
};

const initialItems = [
  { id: 1, kode: 'ALM-M', nama: 'Jas Almamater Ukuran M', kategori: 'Almamater', stok: 68, kapasitas: 100 },
  { id: 2, kode: 'ALM-L', nama: 'Jas Almamater Ukuran L', kategori: 'Almamater', stok: 42, kapasitas: 100 },
  { id: 3, kode: 'ALM-XL', nama: 'Jas Almamater Ukuran XL', kategori: 'Almamater', stok: 14, kapasitas: 80 },
  { id: 4, kode: 'MDL-AI', nama: 'Modul Praktikum Kecerdasan Buatan', kategori: 'Modul Praktikum', stok: 55, kapasitas: 70 },
  { id: 5, kode: 'MDL-BD', nama: 'Modul Praktikum Big Data', kategori: 'Modul Praktikum', stok: 12, kapasitas: 70 },
  { id: 6, kode: 'MRC-PKK', nama: 'Paket Lanyard & Totebag PKKMB', kategori: 'Merchandise', stok: 120, kapasitas: 150 }
];

const initialRequests = [
  { id: 501, pemohon: 'Komting Kelas Informatika 5C', itemId: 4, qty: 35, status: 'MENUNGGU', waktu: '2026-11-26 08:45' },
  { id: 502, pemohon: 'Panitia Seminar Nasional BEM', itemId: 6, qty: 40, status: 'MENUNGGU', waktu: '2026-11-26 10:15' },
  { id: 503, pemohon: 'Sekretariat Prodi Informatika', itemId: 1, qty: 20, status: 'SELESAI', waktu: '2026-11-25 14:00' }
];

const initialLogs = [
  { id: 901, waktu: '2026-11-25 09:00', jenis: 'MASUK', kode: 'ALM-M', nama: 'Jas Almamater Ukuran M', qty: 88, pihak: 'CV Garuda Konveksi' },
  { id: 902, waktu: '2026-11-25 14:00', jenis: 'KELUAR', kode: 'ALM-M', nama: 'Jas Almamater Ukuran M', qty: 20, pihak: 'Sekretariat Prodi Informatika' },
  { id: 903, waktu: '2026-11-26 08:00', jenis: 'MASUK', kode: 'MDL-AI', nama: 'Modul Praktikum Kecerdasan Buatan', qty: 55, pihak: 'Percetakan Utama Kampus' }
];

let items = JSON.parse(localStorage.getItem(KEYS.ITEMS)) || [...initialItems];
let requests = JSON.parse(localStorage.getItem(KEYS.REQUESTS)) || [...initialRequests];
let logs = JSON.parse(localStorage.getItem(KEYS.LOGS)) || [...initialLogs];
let activeCategory = 'ALL';

/* =========================================
   ANIMASI HUJAN VERTIKAL PADA HALAMAN DEPAN
   ========================================= */
function initRainAnimation() {
  const canvas = document.getElementById('rain-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const dropCount = 95;
  const drops = Array.from({ length: dropCount }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    length: 14 + Math.random() * 22,
    speed: 4 + Math.random() * 6,
    opacity: 0.25 + Math.random() * 0.55,
    thickness: Math.random() > 0.7 ? 2 : 1.2
  }));

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (const d of drops) {
      ctx.beginPath();
      ctx.strokeStyle = `rgba(255, 255, 255, ${d.opacity})`;
      ctx.lineWidth = d.thickness;
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x, d.y + d.length);
      ctx.stroke();

      d.y += d.speed;
      if (d.y > height) {
        d.y = -d.length;
        d.x = Math.random() * width;
      }
    }
    requestAnimationFrame(draw);
  }

  draw();
}

/* =========================================
   SWITCH LOGIN <-> REGISTER & AUTENTIKASI
   ========================================= */
function toggleAuthMode(mode) {
  const loginBox = document.getElementById('auth-login-box');
  const registerBox = document.getElementById('auth-register-box');

  if (mode === 'register') {
    loginBox.classList.add('hidden');
    registerBox.classList.remove('hidden');
  } else {
    registerBox.classList.add('hidden');
    loginBox.classList.remove('hidden');
  }
}

document.getElementById('login-form').addEventListener('submit', e => {
  e.preventDefault();
  const username = document.getElementById('login-username').value.trim() || 'Koordinator Logistik';
  localStorage.setItem(KEYS.USER, username);
  startWorkspace(username);
});

document.getElementById('register-form').addEventListener('submit', e => {
  e.preventDefault();
  const fullName = document.getElementById('reg-fullname').value.trim();
  const username = document.getElementById('reg-username').value.trim();
  const displayUser = fullName || username || 'Koordinator Baru';

  localStorage.setItem(KEYS.USER, displayUser);
  startWorkspace(displayUser);
  notify(`Akun ${displayUser} berhasil dibuat!`);
});

function startWorkspace(user) {
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('app-screen').classList.remove('hidden');
  document.getElementById('user-badge').textContent = user;
  refreshUI();
}

function logout() {
  localStorage.removeItem(KEYS.USER);
  document.getElementById('app-screen').classList.add('hidden');
  document.getElementById('login-screen').classList.remove('hidden');
  toggleAuthMode('login');
}

/* =========================================
   LOGIKA DATA & DASHBOARD CAMPUSSUPPLY
   ========================================= */
function persist() {
  localStorage.setItem(KEYS.ITEMS, JSON.stringify(items));
  localStorage.setItem(KEYS.REQUESTS, JSON.stringify(requests));
  localStorage.setItem(KEYS.LOGS, JSON.stringify(logs));
}

function nowString() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function notify(msg) {
  const toast = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 3000);
}

function switchTab(tabName) {
  document.querySelectorAll('.tab-view').forEach(el => el.classList.add('hidden'));
  document.getElementById(`view-${tabName}`).classList.remove('hidden');

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
}

function setCategoryFilter(cat) {
  activeCategory = cat;
  document.querySelectorAll('.cat-pill').forEach(pill => {
    pill.classList.toggle('active', pill.dataset.cat === cat);
  });
  renderStockCards();
}

function renderMetrics() {
  const totalStok = items.reduce((acc, i) => acc + Number(i.stok), 0);
  const pendingCount = requests.filter(r => r.status === 'MENUNGGU').length;
  const distributedTotal = logs
    .filter(l => l.jenis === 'KELUAR')
    .reduce((acc, l) => acc + Number(l.qty), 0);

  document.getElementById('metric-total-stok').textContent = totalStok;
  document.getElementById('metric-total-sku').textContent = items.length;
  document.getElementById('metric-pending').textContent = pendingCount;
  document.getElementById('metric-distributed').textContent = distributedTotal;
  document.getElementById('pending-badge').textContent = pendingCount;
}

function renderStockCards() {
  const keyword = (document.getElementById('search-stock').value || '').toLowerCase();
  const filtered = items.filter(item => {
    const matchCat = activeCategory === 'ALL' || item.kategori === activeCategory;
    const matchText = item.nama.toLowerCase().includes(keyword) || item.kode.toLowerCase().includes(keyword);
    return matchCat && matchText;
  });

  const grid = document.getElementById('stock-cards-grid');
  if (filtered.length === 0) {
    grid.innerHTML = `<div class="col-span-full bg-white p-8 rounded-2xl border border-stone-200 text-center text-xs text-stone-400">Tidak ada perlengkapan yang sesuai filter.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(item => {
    const pct = Math.min(100, Math.round((item.stok / item.kapasitas) * 100));
    const isLow = pct <= 25;
    const barColor = isLow ? 'bg-amber-500' : 'bg-emerald-600';
    const statusText = isLow
      ? `<span class="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">Perlu Restock</span>`
      : `<span class="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">Tersedia</span>`;

    return `
      <div class="bg-white p-5 rounded-2xl border border-stone-200 flex flex-col justify-between hover:border-emerald-300 transition">
        <div>
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-[11px] font-mono font-bold text-stone-500 bg-stone-100 px-2 py-0.5 rounded">${item.kode}</span>
            ${statusText}
          </div>
          <h4 class="font-bold text-sm text-stone-900">${item.nama}</h4>
          <p class="text-xs text-stone-500 mt-0.5">${item.kategori}</p>
        </div>

        <div class="mt-4">
          <div class="flex justify-between text-xs mb-1">
            <span class="text-stone-500">Kapasitas Gudang</span>
            <span class="font-bold text-stone-800">${item.stok} / ${item.kapasitas} unit</span>
          </div>
          <div class="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
            <div class="${barColor} h-full rounded-full" style="width: ${pct}%"></div>
          </div>

          <div class="flex gap-2 mt-4 pt-3 border-t border-stone-100">
            <button onclick="openTxModal('MASUK', ${item.id})"
              class="flex-1 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition">
              + Masuk
            </button>
            <button onclick="openTxModal('KELUAR', ${item.id})"
              class="flex-1 py-1.5 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition">
              Distribusi
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderRequests() {
  const container = document.getElementById('requests-list');
  if (requests.length === 0) {
    container.innerHTML = `<div class="bg-white p-6 rounded-2xl border border-stone-200 text-center text-xs text-stone-400">Belum ada pengajuan permintaan.</div>`;
    return;
  }

  container.innerHTML = requests.map(req => {
    const item = items.find(i => i.id === req.itemId);
    const itemName = item ? `${item.nama} (${item.kode})` : 'Item Dihapus';
    const isPending = req.status === 'MENUNGGU';

    return `
      <div class="bg-white p-4 rounded-2xl border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1">
          <div class="flex items-center gap-2">
            <span class="text-xs font-bold text-stone-900">${req.pemohon}</span>
            <span class="text-[11px] text-stone-400">• ${req.waktu}</span>
          </div>
          <p class="text-xs text-stone-600">
            Meminta <strong class="text-stone-900">${req.qty} unit</strong> — ${itemName}
          </p>
        </div>

        <div class="flex items-center gap-2">
          ${isPending
            ? `<button onclick="fulfillRequest(${req.id})" class="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-4 py-2 rounded-xl transition">
                Setujui &amp; Distribusikan
              </button>`
            : `<span class="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                ✓ Terdistribusi
              </span>`
          }
        </div>
      </div>
    `;
  }).join('');
}

function fulfillRequest(reqId) {
  const req = requests.find(r => r.id === reqId);
  if (!req || req.status !== 'MENUNGGU') return;

  const item = items.find(i => i.id === req.itemId);
  if (!item) {
    notify('Item tidak ditemukan di katalog.');
    return;
  }
  if (req.qty > item.stok) {
    notify(`Stok ${item.nama} tidak mencukupi (tersisa ${item.stok} unit).`);
    return;
  }

  item.stok -= req.qty;
  req.status = 'SELESAI';
  logs.unshift({
    id: Date.now(),
    waktu: nowString(),
    jenis: 'KELUAR',
    kode: item.kode,
    nama: item.nama,
    qty: req.qty,
    pihak: `Permintaan: ${req.pemohon}`
  });

  persist();
  refreshUI();
  notify(`Permintaan ${req.pemohon} berhasil diproses!`);
}

document.getElementById('form-new-request').addEventListener('submit', e => {
  e.preventDefault();
  const pemohon = document.getElementById('req-pemohon').value.trim();
  const itemId = Number(document.getElementById('req-item').value);
  const qty = parseInt(document.getElementById('req-qty').value, 10);

  requests.unshift({
    id: Date.now(),
    pemohon,
    itemId,
    qty,
    status: 'MENUNGGU',
    waktu: nowString()
  });

  persist();
  e.target.reset();
  refreshUI();
  notify('Pengajuan permintaan ditambahkan ke antrean.');
});

function renderCatalog() {
  const tbody = document.getElementById('catalog-table');
  tbody.innerHTML = items.map(item => `
    <tr class="hover:bg-stone-50">
      <td class="px-5 py-3 font-mono text-xs font-bold text-stone-700">${item.kode}</td>
      <td class="px-5 py-3 font-medium text-stone-900">${item.nama}</td>
      <td class="px-5 py-3 text-stone-600">${item.kategori}</td>
      <td class="px-5 py-3 font-semibold text-stone-800">${item.stok} / ${item.kapasitas}</td>
      <td class="px-5 py-3 text-right">
        <button onclick="removeItem(${item.id})" class="text-xs font-semibold text-rose-600 hover:text-rose-800">Hapus</button>
      </td>
    </tr>
  `).join('');

  const options = items.map(i => `<option value="${i.id}">[${i.kode}] ${i.nama} (Stok: ${i.stok})</option>`).join('');
  document.getElementById('req-item').innerHTML = options;
  document.getElementById('modal-item-select').innerHTML = options;
}

document.getElementById('form-add-item').addEventListener('submit', e => {
  e.preventDefault();
  const kode = document.getElementById('add-kode').value.trim().toUpperCase();
  const nama = document.getElementById('add-nama').value.trim();
  const kategori = document.getElementById('add-kategori').value;
  const kapasitas = parseInt(document.getElementById('add-kapasitas').value, 10) || 100;

  if (items.some(i => i.kode === kode)) {
    notify(`Kode SKU ${kode} sudah ada.`);
    return;
  }

  items.push({ id: Date.now(), kode, nama, kategori, stok: 0, kapasitas });
  persist();
  e.target.reset();
  refreshUI();
  notify('Varian perlengkapan baru berhasil disimpan.');
});

function removeItem(id) {
  items = items.filter(i => i.id !== id);
  persist();
  refreshUI();
  notify('Item dihapus dari master katalog.');
}

function renderAuditTable() {
  const filter = document.getElementById('audit-filter').value;
  const data = filter === 'ALL' ? logs : logs.filter(l => l.jenis === filter);
  const tbody = document.getElementById('audit-table');

  tbody.innerHTML = data.map(l => {
    const badge = l.jenis === 'MASUK'
      ? `<span class="px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-emerald-100 text-emerald-800">Masuk</span>`
      : `<span class="px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-amber-100 text-amber-800">Keluar</span>`;

    return `
      <tr class="hover:bg-stone-50">
        <td class="px-5 py-3 text-xs text-stone-500">${l.waktu}</td>
        <td class="px-5 py-3">${badge}</td>
        <td class="px-5 py-3 font-medium text-stone-900">${l.nama} <span class="text-xs text-stone-400">(${l.kode})</span></td>
        <td class="px-5 py-3 font-bold text-stone-800">${l.jenis === 'MASUK' ? '+' : '-'}${l.qty}</td>
        <td class="px-5 py-3 text-stone-600">${l.pihak}</td>
      </tr>
    `;
  }).join('');
}

function openTxModal(type, preselectedId = null) {
  document.getElementById('modal-type').value = type;
  document.getElementById('modal-title').textContent =
    type === 'MASUK' ? 'Catat Pasokan Masuk dari Vendor' : 'Catat Distribusi Langsung';
  document.getElementById('modal-party-label').textContent =
    type === 'MASUK' ? 'Nama Vendor / Percetakan' : 'Unit / Mahasiswa Penerima';
  document.getElementById('modal-submit-btn').textContent =
    type === 'MASUK' ? 'Tambah Stok' : 'Keluarkan Stok';

  if (preselectedId) {
    document.getElementById('modal-item-select').value = preselectedId;
  }
  document.getElementById('tx-modal').classList.remove('hidden');
}

function closeTxModal() {
  document.getElementById('tx-modal').classList.add('hidden');
  document.getElementById('form-modal-tx').reset();
}

document.getElementById('form-modal-tx').addEventListener('submit', e => {
  e.preventDefault();
  const type = document.getElementById('modal-type').value;
  const itemId = Number(document.getElementById('modal-item-select').value);
  const qty = parseInt(document.getElementById('modal-qty').value, 10);
  const pihak = document.getElementById('modal-party').value.trim();

  const item = items.find(i => i.id === itemId);
  if (!item) return;

  if (type === 'KELUAR' && qty > item.stok) {
    notify(`Gagal: stok ${item.nama} hanya tersisa ${item.stok} unit.`);
    return;
  }

  item.stok = type === 'MASUK' ? item.stok + qty : item.stok - qty;
  logs.unshift({
    id: Date.now(),
    waktu: nowString(),
    jenis: type,
    kode: item.kode,
    nama: item.nama,
    qty,
    pihak
  });

  persist();
  closeTxModal();
  refreshUI();
  notify(type === 'MASUK' ? `Stok ${item.nama} bertambah +${qty}.` : `Distribusi ${qty} ${item.nama} tercatat.`);
});

function resetDemo() {
  items = [...initialItems];
  requests = [...initialRequests];
  logs = [...initialLogs];
  persist();
  refreshUI();
  notify('Data simulasi dikembalikan ke kondisi awal.');
}

function refreshUI() {
  renderMetrics();
  renderStockCards();
  renderRequests();
  renderCatalog();
  renderAuditTable();
  lucide.createIcons();
}

document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();
  initRainAnimation();
  const savedUser = localStorage.getItem(KEYS.USER);
  if (savedUser) startWorkspace(savedUser);
});