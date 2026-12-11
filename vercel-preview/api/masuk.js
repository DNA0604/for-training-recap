import { allow, callGas, cookie, flowCookie, redirect } from '../lib/gas.js';

export default async function handler(req, res) {
  if (!allow(req, res, 'GET')) return;
  try {
    const r = await callGas('masuk');
    if (!r.sukses || !/^AKS-[a-f0-9]{64}$/i.test(r.state) || !/^[a-f0-9]{64}$/i.test(r.browser_key) ||
        !/^https:\/\/accounts\.google\.com\/o\/oauth2\/v2\/auth\?/.test(r.url)) throw Error();
    res.setHeader('Set-Cookie', cookie(flowCookie, r.state + '.' + r.browser_key, 300));
    return redirect(res, r.url);
  } catch {
    return redirect(res, '/?login=gagal');
  }
}
