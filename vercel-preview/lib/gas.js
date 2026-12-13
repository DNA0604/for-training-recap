import { createHmac } from 'node:crypto';

export const sessionCookie = '__Host-pelatihan-uji';
export const flowCookie = '__Host-pelatihan-uji-flow';

export function clearCache(res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
}

export function cookie(name, value, age) {
  return `${name}=${value}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;
}

export function readCookie(req, name) {
  return (req.headers.cookie || '').split(';').map(v => v.trim())
    .find(v => v.startsWith(name + '='))?.slice(name.length + 1) || '';
}

export function allow(req, res, method) {
  clearCache(res);
  if (req.method === method) return true;
  res.setHeader('Allow', method);
  res.status(405).json({ sukses: false });
  return false;
}

export function redirect(res, location) {
  res.setHeader('Location', location);
  return res.status(303).end();
}

export async function callGas(aksi, data = {}, timing) {
  const { GAS_PREVIEW_URL: url, GAS_PREVIEW_SECRET: secret } = process.env;
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url || '') ||
      !/^[a-f0-9]{64}$/i.test(secret || '')) {
    throw Error('Pengaturan salinan GAS belum tersedia.');
  }
  const payload = JSON.stringify({ aksi, waktu: Date.now(), data });
  const signature = createHmac('sha256', secret).update(payload).digest('hex');
  const signal = AbortSignal.timeout(30000);
  const start = performance.now();
  let response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ payload, signature }),
    redirect: 'manual',
    signal,
  });
  if (timing) timing.post = Math.round(performance.now() - start);
  let resultStart;
  if (response.status === 302 || response.status === 303) {
    const next = new URL(response.headers.get('Location'));
    if (next.origin !== 'https://script.googleusercontent.com') throw Error('Redirect GAS tidak sesuai.');
    resultStart = performance.now();
    response = await fetch(next, { redirect: 'error', signal });
  }
  if (!response.ok || !response.headers.get('Content-Type')?.startsWith('application/json')) {
    throw Error('Layanan salinan GAS belum tersedia.');
  }
  const result = await response.json();
  if (timing && resultStart !== undefined) timing.result = Math.round(performance.now() - resultStart);
  return result;
}
