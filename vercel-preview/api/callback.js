import { allow, callGas, cookie, flowCookie, readCookie, redirect, sessionCookie } from '../lib/gas.js';

export default async function handler(req, res) {
  if (!allow(req, res, 'GET')) return;
  const expiredFlow = cookie(flowCookie, '', 0);
  res.setHeader('Set-Cookie', expiredFlow);
  try {
    const { state, code, error } = Object.fromEntries(new URL(req.url, 'https://local.invalid').searchParams);
    const [expected, browser_key] = readCookie(req, flowCookie).split('.');
    if (error || !code || code.length > 4096 || state !== expected ||
        !/^AKS-[a-f0-9]{64}$/i.test(state || '') || !/^[a-f0-9]{64}$/i.test(browser_key || '')) throw Error();
    const result = await callGas('callback', { state, code, browser_key });
    const remaining = Math.min(14400, Math.floor((result.expires - Date.now()) / 1000));
    if (!result.sukses || !/^[a-f0-9]{64}$/i.test(result.token || '') || !Number.isFinite(remaining) || remaining < 1) throw Error();
    res.setHeader('Set-Cookie', [expiredFlow, cookie(sessionCookie, result.token, remaining)]);
    return redirect(res, '/beranda');
  } catch {
    return redirect(res, '/?login=gagal');
  }
}
