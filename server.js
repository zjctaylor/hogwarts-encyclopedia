import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8'
};

const port = Number(process.env.PORT) || 8080;
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-cache'
  });
  res.end(body);
}

function serveFile(res, filePath, isHead = false) {
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const cacheControl =
      ext === '.html'
        ? 'no-cache'
        : ext === '.png' || ext === '.jpg' || ext === '.webp' || ext === '.svg' || ext === '.woff2'
          ? 'public, max-age=86400'
          : 'public, max-age=300';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stat.size,
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff'
    });

    if (isHead) {
      res.end();
      return;
    }

    const stream = fs.createReadStream(filePath);
    stream.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      }
      res.end('Internal Server Error');
    });
    stream.pipe(res);
  });
}

const server = http.createServer((req, res) => {
  const method = req.method || 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    sendJson(res, 405, { error: 'Method Not Allowed' });
    return;
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  } catch {
    sendJson(res, 400, { error: 'Bad Request' });
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(parsedUrl.pathname);
  } catch {
    sendJson(res, 400, { error: 'Invalid URL encoding' });
    return;
  }

  if (pathname === '/healthz') {
    sendJson(res, 200, { status: 'ok' });
    return;
  }

  if (pathname === '/') {
    serveFile(res, path.join(PUBLIC_DIR, 'index.html'), method === 'HEAD');
    return;
  }

  const relativePath = pathname.replace(/^\/+/, '');
  const resolved = path.resolve(PUBLIC_DIR, relativePath);

  if (!resolved.startsWith(PUBLIC_DIR + path.sep) && resolved !== PUBLIC_DIR) {
    sendJson(res, 403, { error: 'Forbidden' });
    return;
  }

  fs.stat(resolved, (err, stat) => {
    if (!err && stat.isFile()) {
      serveFile(res, resolved, method === 'HEAD');
      return;
    }

    // Fallback to index.html for client-side non-asset navigation routes
    const ext = path.extname(pathname);
    if (!ext) {
      serveFile(res, path.join(PUBLIC_DIR, 'index.html'), method === 'HEAD');
      return;
    }

    sendJson(res, 404, { error: 'Not Found' });
  });
});

server.listen(port, host, () => {
  console.log(`Server running at http://localhost:${port}`);
});
