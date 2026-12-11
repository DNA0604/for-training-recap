import { allow, callGas, cookie, readCookie, sessionCookie } from '../lib/gas.js';

export default async function handler(req, res) {
  if (!allow(req, res, 'POST')) return;
  if (req.headers['sec-fetch-site'] !== 'same-origin') return res.status(403).json({ sukses: false });
  try {
    const token = readCookie(req, sessionCookie);
    if (/^[a-f0-9]{64}$/i.test(token) && !(await callGas('keluar', { token })).sukses) throw Error();
    res.setHeader('Set-Cookie', cookie(sessionCookie, '', 0));
    return res.status(200).json({ sukses: true });
  } catch {
    return res.status(502).json({ sukses: false });
  }
}
