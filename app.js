(() => {
  const $ = (selector) => document.querySelector(selector);
  const formatMoney = (amount) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  const formatDate = (date) => new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date));
  const esc = (value = '') => String(value).replace(/[&<>'"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;' }[c]));
  const initials = (name = '') => name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(word => word[0]).join('').toUpperCase() || '?';

  let records = [];
  let supabaseClient = null;
  let currentSession = null;
  let isLoading = false;
  let isConfigured = false;

  const isAdmin = () => Boolean(currentSession && currentSession.user);

  function toast(message, type = 'success') {
    const item = document.createElement('div');
    item.className = `toast ${type}`;
    item.textContent = message;
    $('#toastRegion').append(item);
    setTimeout(() => item.remove(), 3600);
  }

  function setStatusBanner(message = '', type = 'info') {
    const banner = $('#statusBanner');
    if (!message) {
      banner.hidden = true;
      banner.textContent = '';
      banner.className = 'status-banner';
      return;
    }
    banner.hidden = false;
    banner.textContent = message;
    banner.className = `status-banner ${type}`;
  }

  function updateConnectionUI() {
    const dot = $('#connectionDot');
    const label = $('#connectionLabel');
    if (!navigator.onLine) {
      dot.className = 'dot offline';
      label.textContent = 'Sedang offline';
      return;
    }
    if (!isConfigured) {
      dot.className = 'dot warn';
      label.textContent = 'Supabase belum dikonfigurasi';
      return;
    }
    dot.className = 'dot';
    label.textContent = 'Database bersama (Supabase)';
  }

  function updateAuthUI() {
    const admin = isAdmin();
    document.querySelectorAll('[data-admin-only]').forEach((el) => {
      el.hidden = !admin;
    });

    const userInfo = $('#authUserInfo');
    const authBtn = $('#authActionBtn');
    const mobileBtn = $('#mobileAuthBtn');

    if (admin) {
      userInfo.hidden = false;
      userInfo.textContent = `Admin: ${currentSession.user.email || 'Aktif'}`;
      authBtn.textContent = 'Keluar';
      mobileBtn.textContent = 'Keluar';
    } else {
      userInfo.hidden = true;
      userInfo.textContent = '';
      authBtn.textContent = 'Masuk Admin';
      mobileBtn.textContent = 'Admin';
    }

    const gate = $('#adminGateNotice');
    const form = $('#envelopeForm');
    if (gate && form) {
      gate.hidden = admin;
      form.hidden = !admin;
    }
  }

  function initSupabase() {
    const cfg = window.APP_CONFIG;
    const rawUrl = (cfg?.supabaseUrl || '').trim().replace(/\/+$/, '');
    const rawKey = (cfg?.supabaseAnonKey || '').trim();
    const hasValues = rawUrl && rawKey &&
      !rawUrl.includes('YOUR_PROJECT_REF') &&
      !rawUrl.includes('abcdefghijklmno.supabase.co') &&
      !rawKey.includes('YOUR_SUPABASE_ANON_KEY');

    if (!hasValues) {
      isConfigured = false;
      updateConnectionUI();
      setStatusBanner('Konfigurasi Supabase belum valid. Periksa SUPABASE_URL dan SUPABASE_ANON_KEY (gunakan URL proyek Anda, bukan URL contoh).', 'info');
      return false;
    }

    if (rawKey.startsWith('sb_secret_')) {
      isConfigured = false;
      updateConnectionUI();
      setStatusBanner('Keamanan: SUPABASE_ANON_KEY tidak boleh memakai kunci rahasia (sb_secret_). Ganti dengan kunci anon public / sb_publishable_ di GitHub Variables atau config.js.', 'error');
      return false;
    }

    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      isConfigured = false;
      updateConnectionUI();
      setStatusBanner('SDK Supabase gagal dimuat. Periksa koneksi internet Anda lalu muat ulang halaman.', 'error');
      return false;
    }

    supabaseClient = window.supabase.createClient(rawUrl, rawKey);
    isConfigured = true;
    updateConnectionUI();
    return true;
  }

  function mapErrorMessage(error, fallback) {
    if (!navigator.onLine) return 'Anda sedang offline. Sambungkan internet untuk mengakses database bersama.';
    const msg = String(error?.message || '');
    const lower = msg.toLowerCase();
    if (error?.code === '42501' || lower.includes('row-level security')) {
      return `Akses ditolak. Pastikan email Anda terdaftar sebagai admin dan memiliki izin tabel di Supabase.${msg ? ` (${msg})` : ''}`;
    }
    if (lower.includes('invalid login credentials')) {
      return 'Email atau password admin salah.';
    }
    if (lower.includes('failed to fetch')) {
      return `${fallback}: tidak dapat menghubungi server Supabase. Periksa koneksi atau SUPABASE_URL.`;
    }
    return msg ? `${fallback}: ${msg}` : fallback;
  }

  async function loadRecords() {
    if (!supabaseClient) {
      records = [];
      renderDashboard();
      renderTable();
      return;
    }

    isLoading = true;
    renderDashboard();
    renderTable();

    const { data, error } = await supabaseClient
      .from('envelopes')
      .select('id, giver_name, amount, notes, created_at, updated_at')
      .order('created_at', { ascending: false });

    isLoading = false;

    if (error) {
      setStatusBanner(mapErrorMessage(error, 'Gagal memuat data amplop'), 'error');
      renderDashboard();
      renderTable();
      return;
    }

    if (navigator.onLine) setStatusBanner('');
    records = data || [];
    renderDashboard();
    renderTable();
  }

  function route(name) {
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active-view', v.id === name));
    document.querySelectorAll('.nav-link').forEach(v => v.classList.toggle('active', v.dataset.route === name));
    $('.sidebar').classList.remove('open');
    updateAuthUI();
    if (name === 'dashboard') renderDashboard();
    if (name === 'envelopes') renderTable();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function go(name) {
    history.replaceState(null, '', '#' + name);
    route(name);
  }

  function recordMarkup(record) {
    return `<div class="record"><div class="record-avatar">${esc(initials(record.giver_name))}</div><div><p class="record-name">${esc(record.giver_name)}</p><p class="record-note">${esc(record.notes || 'Tanpa keterangan')}</p></div><div class="record-amount">${formatMoney(record.amount)}</div></div>`;
  }

  function renderDashboard() {
    $('#totalRecords').textContent = records.length;
    $('#uniqueGivers').textContent = new Set(records.map(r => r.giver_name.trim().toLocaleLowerCase('id'))).size;

    if (isLoading && records.length === 0) {
      $('#latestRecords').innerHTML = '<div class="empty">Memuat data amplop dari database...</div>';
      return;
    }

    const query = $('#dashboardSearch').value.trim().toLocaleLowerCase('id');
    const found = records
      .filter(r => r.giver_name.toLocaleLowerCase('id').includes(query))
      .slice(0, 5);

    $('#latestRecords').innerHTML = found.length
      ? found.map(recordMarkup).join('')
      : `<div class="empty">${query ? 'Nama pemberi tidak ditemukan.' : 'Belum ada amplop yang dicatat.'}</div>`;
  }

  function filteredRecords() {
    const query = $('#listSearch').value.trim().toLocaleLowerCase('id');
    const result = records.filter(r => r.giver_name.toLocaleLowerCase('id').includes(query));
    const mode = $('#sortRecords').value;
    result.sort((a, b) => {
      if (mode === 'name-asc') return a.giver_name.localeCompare(b.giver_name, 'id');
      if (mode === 'name-desc') return b.giver_name.localeCompare(a.giver_name, 'id');
      if (mode === 'amount-asc') return a.amount - b.amount;
      if (mode === 'amount-desc') return b.amount - a.amount;
      return new Date(b.created_at) - new Date(a.created_at);
    });
    return result;
  }

  function renderTable() {
    if (isLoading && records.length === 0) {
      $('#resultCount').textContent = 'Memuat data...';
      $('#tableRecords').innerHTML = '<div class="empty">Memuat daftar amplop dari database...</div>';
      return;
    }

    const found = filteredRecords();
    const admin = isAdmin();
    $('#resultCount').textContent = `${found.length} dari ${records.length} catatan`;
    $('#tableRecords').innerHTML = found.length
      ? `<table class="data-table"><thead><tr><th>Nama pemberi</th><th>Nominal</th><th>Keterangan</th><th>Dicatat</th><th></th></tr></thead><tbody>${found.map(r => `<tr><td class="name-cell" data-label="Nama pemberi">${esc(r.giver_name)}</td><td data-label="Nominal"><b>${formatMoney(r.amount)}</b></td><td class="notes-cell" data-label="Keterangan">${esc(r.notes || '—')}</td><td data-label="Dicatat">${formatDate(r.created_at)}</td><td class="action-cell" data-label="Aksi"><button class="small-button" data-detail="${r.id}">Detail</button>${admin ? `<button class="small-button" data-edit="${r.id}">Edit</button><button class="small-button danger" data-delete="${r.id}">Hapus</button>` : ''}</td></tr>`).join('')}</tbody></table>`
      : `<div class="empty">${records.length ? 'Tidak ada catatan yang sesuai dengan pencarian.' : 'Belum ada catatan amplop di database.'}</div>`;
  }

  function resetForm() {
    $('#envelopeForm').reset();
    $('#recordId').value = '';
    $('#addPageTitle').textContent = 'Tambah amplop';
    $('#formTitle').textContent = 'Informasi pemberi';
    $('#submitButton').innerHTML = 'Simpan Amplop <span>→</span>';
    $('#submitButton').disabled = false;
    $('#nameError').textContent = '';
    $('#amountError').textContent = '';
  }

  function openForm(id) {
    if (!isAdmin()) {
      openLoginModal();
      return;
    }
    resetForm();
    const rec = records.find(r => r.id === id);
    if (rec) {
      $('#recordId').value = rec.id;
      $('#giverName').value = rec.giver_name;
      $('#amount').value = new Intl.NumberFormat('id-ID').format(rec.amount);
      $('#notes').value = rec.notes || '';
      $('#addPageTitle').textContent = 'Edit amplop';
      $('#formTitle').textContent = 'Ubah informasi pemberi';
      $('#submitButton').innerHTML = 'Simpan Perubahan <span>→</span>';
    }
    go('add');
    setTimeout(() => $('#giverName').focus(), 200);
  }

  function deleteRecord(id) {
    if (!isAdmin()) {
      openLoginModal();
      return;
    }
    const rec = records.find(r => r.id === id);
    if (!rec) return;
    $('#modalRoot').innerHTML = `<div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="deleteTitle"><div class="modal"><h2 id="deleteTitle">Hapus catatan?</h2><p>Catatan amplop dari <b>${esc(rec.giver_name)}</b> akan dihapus secara permanen. Tindakan ini tidak dapat dibatalkan.</p><div class="modal-actions"><button class="secondary-button" id="cancelDelete">Batal</button><button class="primary-button" id="confirmDelete">Ya, Hapus</button></div></div></div>`;
    $('#cancelDelete').onclick = () => { $('#modalRoot').innerHTML = ''; };
    $('#confirmDelete').onclick = async () => {
      const btn = $('#confirmDelete');
      btn.disabled = true;
      btn.textContent = 'Menghapus...';
      const { error } = await supabaseClient.from('envelopes').delete().eq('id', id);
      if (error) {
        btn.disabled = false;
        btn.textContent = 'Ya, Hapus';
        toast(mapErrorMessage(error, 'Gagal menghapus catatan'), 'error');
        return;
      }
      $('#modalRoot').innerHTML = '';
      await loadRecords();
      toast('Catatan amplop berhasil dihapus.');
    };
  }

  function showDetail(id) {
    const r = records.find(x => x.id === id);
    if (!r) return;
    const admin = isAdmin();
    $('#modalRoot').innerHTML = `<div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="detailTitle"><div class="modal"><h2 id="detailTitle">Detail amplop</h2><p><b>Nama pemberi</b><br>${esc(r.giver_name)}</p><p><b>Nominal</b><br>${formatMoney(r.amount)}</p><p><b>Keterangan</b><br>${esc(r.notes || 'Tidak ada keterangan')}</p><p><b>Waktu pencatatan</b><br>${formatDate(r.created_at)}</p><p><b>Terakhir diubah</b><br>${formatDate(r.updated_at || r.created_at)}</p><div class="modal-actions"><button class="secondary-button" id="closeDetail">Tutup</button>${admin ? '<button class="primary-button" id="detailEdit">Edit Data</button>' : ''}</div></div></div>`;
    $('#closeDetail').onclick = () => { $('#modalRoot').innerHTML = ''; };
    if (admin) {
      $('#detailEdit').onclick = () => {
        $('#modalRoot').innerHTML = '';
        openForm(id);
      };
    }
  }

  function openLoginModal() {
    if (!supabaseClient) {
      toast('Supabase belum dikonfigurasi dengan benar. Periksa banner status.', 'error');
      return;
    }
    $('#modalRoot').innerHTML = `<div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="loginTitle"><div class="modal"><h2 id="loginTitle">Masuk Admin</h2><p>Masuk dengan email dan password admin yang terdaftar di Supabase.</p><form id="loginForm" novalidate><div class="field"><label for="adminEmail">Email admin <b>*</b></label><input id="adminEmail" type="email" autocomplete="email" placeholder="admin@example.com" required /></div><div class="field"><label for="adminPassword">Password <b>*</b></label><input id="adminPassword" type="password" autocomplete="current-password" placeholder="Masukkan password" required /><small class="error" id="loginError"></small></div><div class="modal-actions"><button type="button" class="secondary-button" id="cancelLogin">Batal</button><button type="submit" class="primary-button" id="submitLogin">Masuk</button></div></form></div></div>`;
    setTimeout(() => $('#adminEmail')?.focus(), 50);
    $('#cancelLogin').onclick = () => { $('#modalRoot').innerHTML = ''; };
    $('#loginForm').onsubmit = async (e) => {
      e.preventDefault();
      const email = $('#adminEmail').value.trim();
      const password = $('#adminPassword').value;
      if (!email) {
        $('#loginError').textContent = 'Email wajib diisi.';
        $('#adminEmail').focus();
        return;
      }
      if (!password) {
        $('#loginError').textContent = 'Password wajib diisi.';
        $('#adminPassword').focus();
        return;
      }
      $('#loginError').textContent = '';
      const btn = $('#submitLogin');
      btn.disabled = true;
      btn.textContent = 'Memproses...';
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        btn.disabled = false;
        btn.textContent = 'Masuk';
        $('#loginError').textContent = mapErrorMessage(error, 'Gagal masuk');
        return;
      }
      currentSession = data?.session || null;
      $('#modalRoot').innerHTML = '';
      updateAuthUI();
      renderTable();
      toast('Berhasil masuk sebagai admin.');
    };
  }

  async function handleAuthAction() {
    if (!supabaseClient) {
      toast('Supabase belum dikonfigurasi.', 'error');
      return;
    }
    if (isAdmin()) {
      const { error } = await supabaseClient.auth.signOut();
      if (error) {
        toast(mapErrorMessage(error, 'Gagal keluar'), 'error');
        return;
      }
      currentSession = null;
      updateAuthUI();
      renderTable();
      toast('Berhasil keluar dari mode admin.');
      return;
    }
    openLoginModal();
  }

  document.addEventListener('click', (e) => {
    const goTarget = e.target.closest('[data-go]');
    if (goTarget) {
      if (goTarget.dataset.go === 'add') resetForm();
      go(goTarget.dataset.go);
    }
    const nav = e.target.closest('[data-route]');
    if (nav) {
      e.preventDefault();
      if (nav.dataset.route === 'add') resetForm();
      go(nav.dataset.route);
    }
    const edit = e.target.closest('[data-edit]');
    if (edit) openForm(edit.dataset.edit);
    const del = e.target.closest('[data-delete]');
    if (del) deleteRecord(del.dataset.delete);
    const detail = e.target.closest('[data-detail]');
    if (detail) showDetail(detail.dataset.detail);
  });

  $('#menuButton').onclick = () => $('.sidebar').classList.toggle('open');
  $('#authActionBtn').onclick = handleAuthAction;
  $('#mobileAuthBtn').onclick = handleAuthAction;
  $('#gateLoginBtn').onclick = openLoginModal;
  $('#dashboardSearch').addEventListener('input', renderDashboard);
  $('#listSearch').addEventListener('input', renderTable);
  $('#sortRecords').addEventListener('change', renderTable);
  $('#amount').addEventListener('input', (e) => {
    const digits = e.target.value.replace(/\D/g, '');
    e.target.value = digits ? new Intl.NumberFormat('id-ID').format(digits) : '';
  });

  $('#envelopeForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isAdmin()) {
      toast('Silakan masuk sebagai admin terlebih dahulu.', 'error');
      openLoginModal();
      return;
    }

    const name = $('#giverName').value.trim();
    const amount = Number($('#amount').value.replace(/\D/g, ''));
    const notes = $('#notes').value.trim();
    let firstInvalid = null;

    $('#nameError').textContent = name ? '' : 'Nama pemberi wajib diisi.';
    if (!name) firstInvalid = $('#giverName');

    $('#amountError').textContent = amount > 0 ? '' : 'Nominal wajib berupa angka positif.';
    if (!(amount > 0) && !firstInvalid) firstInvalid = $('#amount');

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const submitBtn = $('#submitButton');
    const id = $('#recordId').value;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Menyimpan...';

    const payload = {
      giver_name: name,
      amount,
      notes: notes || null,
    };

    const { error } = id
      ? await supabaseClient.from('envelopes').update(payload).eq('id', id)
      : await supabaseClient.from('envelopes').insert(payload);

    submitBtn.disabled = false;
    submitBtn.innerHTML = id ? 'Simpan Perubahan <span>→</span>' : 'Simpan Amplop <span>→</span>';

    if (error) {
      toast(mapErrorMessage(error, 'Gagal menyimpan catatan'), 'error');
      return;
    }

    await loadRecords();
    toast(id ? 'Catatan amplop berhasil diperbarui.' : 'Catatan amplop berhasil disimpan.');
    resetForm();
    go('envelopes');
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      go('dashboard');
      $('#dashboardSearch').focus();
    }
    if (e.key === 'Escape') $('#modalRoot').innerHTML = '';
  });

  window.addEventListener('online', () => {
    updateConnectionUI();
    setStatusBanner('');
    loadRecords();
  });

  window.addEventListener('offline', () => {
    updateConnectionUI();
    setStatusBanner('Koneksi terputus. Tampilan aplikasi tetap tersedia, tetapi data bersama membutuhkan koneksi internet.', 'info');
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    });
  }

  async function bootstrap() {
    const start = location.hash.replace('#', '');
    route(['dashboard', 'add', 'envelopes'].includes(start) ? start : 'dashboard');

    if (!navigator.onLine) {
      setStatusBanner('Anda sedang offline. Sambungkan internet untuk memuat data dari database bersama.', 'info');
    }

    if (initSupabase()) {
      const { data } = await supabaseClient.auth.getSession();
      currentSession = data?.session || null;
      updateAuthUI();

      supabaseClient.auth.onAuthStateChange((_event, session) => {
        currentSession = session;
        updateAuthUI();
        renderTable();
      });

      await loadRecords();
    }
  }

  bootstrap();
})();
