import { allow, callGas, cookie, readCookie, sessionCookie } from '../lib/gas.js';

export default async function handler(req, res) {
  if (!allow(req, res, 'GET')) return;
  const token = readCookie(req, sessionCookie);
  if (!/^[a-f0-9]{64}$/i.test(token)) return res.status(401).json({ sukses: false });
  try {
    const start = performance.now();
    const r = await callGas('beranda', { token });
    const duration = Math.round(performance.now() - start);
    if (r.kode === 'SESI_DIPERLUKAN') {
      res.setHeader('Set-Cookie', cookie(sessionCookie, '', 0));
      return res.status(401).json({ sukses: false });
    }
    if (!r.sukses) return res.status(502).json({ sukses: false });
    const { durasi_gas_ms: gasDuration, durasi_gateway_ms: gateway, ...data } = r;
    const timing = [`vercel_gas;dur=${duration}`];
    for (const [name, ms] of [['gas', gasDuration], ['gas_auth', gateway?.auth], ['gas_data', gateway?.data]]) {
      if (Number.isSafeInteger(ms) && ms >= 0) timing.push(`${name};dur=${ms}`);
    }
    res.setHeader('Server-Timing', timing.join(', '));
    return res.status(200).json(data);
  } catch {
    return res.status(502).json({ sukses: false });
  }
}
