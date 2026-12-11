import { allow, callGas, cookie, readCookie, sessionCookie } from '../lib/gas.js';

export default async function handler(req, res) {
  if (!allow(req, res, 'GET')) return;
  const token = readCookie(req, sessionCookie);
  if (!/^[a-f0-9]{64}$/i.test(token)) return res.status(401).json({ sukses: false });
  try {
    const r = await callGas('beranda', { token });
    if (r.kode === 'SESI_DIPERLUKAN') {
      res.setHeader('Set-Cookie', cookie(sessionCookie, '', 0));
      return res.status(401).json({ sukses: false });
    }
    if (!r.sukses) return res.status(502).json({ sukses: false });
    return res.status(200).json(r);
  } catch {
    return res.status(502).json({ sukses: false });
  }
}
