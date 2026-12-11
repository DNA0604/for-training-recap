const byId = (id) => document.getElementById(id);
const sessionKey = 'monitoring-demo-access';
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
  byId('agenda').replaceChildren(...data.agenda.map((item) => {
    const li = element('li');
    const description = element('div');
    description.append(element('h3', item.nama), element('p', item.program));
    li.append(description, element('span', item.hari + ' · ' + item.waktu));
    return li;
  }));
  byId('programs').replaceChildren(...data.program.map((item) => {
    const li = element('li');
    const description = element('div');
    description.append(element('h3', item.nama), element('p', item.kategori + ' · ' + item.peserta + ' peserta · ' + item.sesi + ' sesi'));
    li.append(description, element('span', item.status, 'demo-label status'));
    return li;
  }));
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

function showRoute() {
  const entered = sessionStorage.getItem(sessionKey) === 'yes';
  const home = entered && location.pathname === '/beranda';
  if (!home && location.pathname === '/beranda') history.replaceState(null, '', '/');
  login.hidden = home;
  dashboard.hidden = !home;
  if (!home) {
    request?.abort();
    return;
  }
  setView('ringkasan');
  byId('dashboard-title').focus();
  void loadHome();
}

byId('enter').addEventListener('click', () => {
  sessionStorage.setItem(sessionKey, 'yes');
  history.pushState(null, '', '/beranda');
  showRoute();
});
byId('logout').addEventListener('click', () => {
  sessionStorage.removeItem(sessionKey);
  history.replaceState(null, '', '/');
  showRoute();
  byId('enter').focus();
});
retry.addEventListener('click', loadHome);
tabs.forEach((tab) => tab.addEventListener('click', () => setView(tab.dataset.view)));
window.addEventListener('popstate', showRoute);
showRoute();
