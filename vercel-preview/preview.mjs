import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import beranda from './api/beranda.js';
import masuk from './api/masuk.js';
import callback from './api/callback.js';
import keluar from './api/keluar.js';

const api = new Map(Object.entries({ beranda, masuk, callback, keluar }));

const pages = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/beranda', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/assets/komdigi.png', ['assets/komdigi.png', 'image/png']],
  ['/assets/gedung-komdigi.jpg', ['assets/gedung-komdigi.jpg', 'image/jpeg']],
]);

createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  const handler = path.startsWith('/api/') ? api.get(path.slice(5)) : null;
  if (handler) {
    res.status = (code) => {
      res.statusCode = code;
      return res;
    };
    res.json = (value) => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify(value));
    };
    await handler(req, res);
    return;
  }
  const asset = pages.get(path);
  if (req.method !== 'GET' || !asset) {
    res.writeHead(404).end();
    return;
  }
  try {
    const [file, type] = asset;
    const contents = await readFile(new URL('./public/' + file, import.meta.url));
    res.writeHead(200, { 'Content-Type': type }).end(contents);
  } catch {
    res.writeHead(500).end();
  }
}).listen(Number(process.env.PORT || 3000), '0.0.0.0');
