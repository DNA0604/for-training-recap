import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { sessionHarness } from './support/sesi-harness.mjs';

const secret = 'a'.repeat(64);
const callback = 'https://monitoring-uji-tahap2.vercel.app/api/callback';

function setup() {
  const h = sessionHarness();
  const { t } = h;
  const { c } = t;
  c.console = { log() {} };
  c.ContentService = {
    MimeType: { JSON: 'application/json' },
    createTextOutput(content) { return { content, setMimeType() { return this; } }; },
  };
  vm.runInContext(fs.readFileSync(new URL('../VercelUji.gs', import.meta.url), 'utf8'), c);
  const props = c.PropertiesService.getScriptProperties();
  function configure(id = t.h.ss.getId()) {
    props.setProperty('VERCEL_UJI_CONFIG', JSON.stringify({
      id_database: id, secret, callback, client_id: 'client-test.apps.googleusercontent.com',
      client_secret: 'uji',
    }));
  }
  function send(aksi, data, { signingKey = secret, waktu = Date.now() } = {}) {
    const payload = JSON.stringify({ aksi, data, waktu });
    const signature = createHmac('sha256', signingKey).update(payload).digest('hex');
    const r = c.doPost({ postData: { contents: JSON.stringify({ payload, signature }) } });
    return JSON.parse(r.content);
  }
  function signIn(email, sub) {
    const start = send('masuk');
    assert.equal(start.sukses, true);
    assert.equal(new URL(start.url).searchParams.get('redirect_uri'), callback);
    const { nonce } = JSON.parse(t.cache.get('GOOGLE-AKSES|' + start.state));
    t.provider({ profile: { email, sub, email_verified: true }, claims: { nonce } });
    const data = { state: start.state, browser_key: start.browser_key, code: 'uji' };
    return { data, finish: () => send('callback', data) };
  }
  return { ...h, configure, send, signIn };
}

test('Jembatan Vercel memerlukan konfigurasi salinan dan permintaan autentik', () => {
  const h = setup();
  h.t.c.SpreadsheetApp.getActiveSpreadsheet = () => null;
  assert.equal(h.send('masuk').sukses, false);
  h.configure('SALINAN_LAIN');
  assert.equal(h.send('masuk').sukses, false);
  h.configure();
  const reads = h.t.calls.length;
  assert.equal(h.send('masuk', {}, { signingKey: 'b'.repeat(64) }).sukses, false);
  assert.equal(h.send('masuk', {}, { waktu: Date.now() - 121000 }).sukses, false);
  assert.equal(h.send('simpanCatatanPerilakuIndex', {}).sukses, false);
  assert.equal(h.t.calls.length, reads);
  assert.equal(h.send('beranda', {}).kode, 'SESI_DIPERLUKAN');
});

test('Pemasangan jembatan menutup halaman GAS meski konfigurasi belum tersedia', () => {
  const h = setup(), c = h.t.c;
  c.HtmlService = new Proxy({}, { get() { throw Error('Halaman GAS seharusnya tertutup.'); } });
  for (const parameter of [{}, {page:'ajukan-akses'}, {page:'uji-login'}, {page:'akses'}, {absen:'qr'}, {state:'AKS-'+'a'.repeat(64),code:'uji'}]) {
    const r = c.doGet({ parameter });
    assert.equal(r.content, 'Backend uji Monitoring Pelatihan. Buka halaman masuk di Vercel.');
  }
  h.configure();
  assert.equal(h.send('masuk').sukses, true);
});

test('Login Vercel memakai akun tertaut, membatasi data menurut peran, dan mengakhiri sesi', () => {
  const h = setup();
  const c = h.t.c, sessionContext = c.Session;
  h.asOwner();
  c.matikanCacheOtorisasiPanitia();
  c.Session = sessionContext;
  c.SpreadsheetApp.getActiveSpreadsheet = () => null;
  h.configure();
  const attempt = h.signIn('petugas@gmail.com', '998877665544332211001');
  assert.equal(h.send('callback', { ...attempt.data, browser_key: 'c'.repeat(64) }).sukses, false);
  const session = attempt.finish();
  assert.equal(session.sukses, true);
  assert.equal(attempt.finish().sukses, false);
  const native = h.call(h.staff, 'muatBerandaIndex');
  const read = c.nilaiSheetPermintaan_;
  const sheets = [];
  c.nilaiSheetPermintaan_ = (sheet, ...args) => {
    sheets.push(sheet.getName());
    return read(sheet, ...args);
  };
  const reads = h.t.calls.length;
  c.console = undefined;
  const data = h.send('beranda', { token: session.token });
  c.console = { log() {} };
  assert.deepEqual(h.t.calls.slice(reads), [h.t.h.ss.getId(), h.t.bookId]);
  assert.equal(data.sukses, true);
  assert.ok(Number.isSafeInteger(data.durasi_gas_ms) && data.durasi_gas_ms >= 0);
  const {auth, data: execution} = data.durasi_gateway_ms;
  for (const ms of [auth, execution]) assert.ok(Number.isSafeInteger(ms) && ms >= 0);
  assert.ok(auth + execution <= data.durasi_gas_ms);
  assert.equal(data.diagnostik_otorisasi.jalur, 'direktori');
  assert.ok(Number.isSafeInteger(data.diagnostik_otorisasi.direktori_ms));
  assert.deepEqual(data.program.map(p => p.id), ['PRG001']);
  for (const key of ['ringkasan', 'program', 'agenda']) assert.deepEqual(data[key], native[key]);
  assert.ok(sheets.includes('Sesi'));
  assert.ok(!sheets.includes('Kehadiran'));
  assert.ok(!sheets.includes('Catatan_Perilaku'));
  assert.ok(!JSON.stringify(data).includes('SECRET-'));
  h.asOwner();
  c.aktifkanCacheOtorisasiPanitia();
  c.Session = sessionContext;
  const cold = h.send('beranda', { token: session.token });
  const warm = h.send('beranda', { token: session.token });
  assert.equal(cold.diagnostik_otorisasi.jalur, 'direktori');
  assert.equal(warm.diagnostik_otorisasi.jalur, 'cache');
  assert.ok(Number.isSafeInteger(warm.diagnostik_otorisasi.cache_ms));
  assert.equal(warm.diagnostik_otorisasi.direktori_ms, undefined);
  assert.deepEqual(warm.ringkasan, data.ringkasan);
  assert.throws(() => h.call({ token: session.token }, 'muatBerandaIndex'), /SESI_DIPERLUKAN/);
  assert.equal(h.send('beranda', { token: h.staff.token }).sukses, false);
  assert.equal(h.send('keluar', { token: session.token }).sukses, true);
  assert.equal(h.send('beranda', { token: session.token }).kode, 'SESI_DIPERLUKAN');
  assert.equal(h.signIn('belum-terdaftar@test.invalid', '998877665544332211188').finish().sukses, false);
});
