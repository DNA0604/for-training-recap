const byId = (id) => document.getElementById(id);
const tabs = [...document.querySelectorAll('[data-view]')];
const login = byId('login');
const dashboard = byId('dashboard');
const status = byId('home-status');
const retry = byId('retry');
let request;

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function setView(id) {
  for (const tab of tabs) {
    const selected = tab.dataset.view === id;
    if (selected) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
    byId(tab.dataset.view).hidden = !selected;
  }
}

function render(data) {
  const stats = [['program', 'Program'], ['aktif', 'Program aktif'], ['peserta', 'Peserta'], ['sesi', 'Sesi']];
  byId('statistics').replaceChildren(...stats.map(([key, label]) => {
    const card = element('div', undefined, 'metric');
    card.append(element('strong', new Intl.NumberFormat('id-ID').format(data.ringkasan[key])), element('span', label));
    return card;
  }));
  const agenda = data.agenda.map((item) => {
    const li = element('li');
    const description = element('div');
    description.append(element('h3', item.nama), element('p', item.nama_program));
    li.append(description, element('span', item.tanggal + ' · ' + item.mulai + '–' + item.selesai));
    return li;
  });
  byId('agenda').replaceChildren(...(agenda.length ? agenda : [element('li', 'Belum ada agenda yang ditampilkan.')]));
  const programs = data.program.map((item) => {
    const li = element('li');
    const description = element('div');
    description.append(element('h3', item.nama), element('p', item.kategori + ' · ' + item.peserta + ' peserta · ' + item.sesi + ' sesi'));
    const label = {aktif:'Aktif', selesai:'Selesai', draft:'Draf'}[item.status] || item.status;
    li.append(description, element('span', label, 'demo-label status'));
    return li;
  });
  byId('programs').replaceChildren(...(programs.length ? programs : [element('li', 'Belum ada program dalam cakupan akun ini.')]));
}

async function loadHome() {
  request?.abort();
  const pending = new AbortController();
  request = pending;
  retry.hidden = true;
  status.hidden = false;
  status.textContent = 'Memuat ringkasan…';
  try {
    const response = await fetch('/api/beranda', { signal: pending.signal });
    if (response.status === 401) {
      if (!pending.signal.aborted) location.replace('/');
      return;
    }
    if (!response.ok) throw Error();
    const data = await response.json();
    if (!data.sukses) throw Error();
    if (pending.signal.aborted) return;
    render(data);
    status.hidden = true;
  } catch {
    if (pending.signal.aborted) return;
    status.textContent = 'Ringkasan belum dapat dimuat.';
    retry.hidden = false;
  }
}

async function logout() {
  const button = byId('logout');
  button.disabled = true;
  try {
    const response = await fetch('/api/keluar', { method: 'POST' });
    if (!response.ok) throw Error();
    location.replace('/');
  } catch {
    status.textContent = 'Sesi belum dapat diakhiri. Coba lagi.';
    status.hidden = false;
    button.disabled = false;
  }
}

byId('logout').addEventListener('click', logout);
retry.addEventListener('click', loadHome);
tabs.forEach((tab) => tab.addEventListener('click', () => setView(tab.dataset.view)));
const home = location.pathname === '/beranda';
login.hidden = home;
dashboard.hidden = !home;
byId('login-error').hidden = !new URLSearchParams(location.search).has('login');
if (home) {
  byId('dashboard-title').focus();
  void loadHome();
}
