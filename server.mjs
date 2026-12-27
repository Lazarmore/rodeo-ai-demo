// Local server: the static page from public/ and the MCP server at /api/mcp. On Vercel, api/mcp.mjs takes its place.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { handleMcp } from './lib/mcp.mjs';

const PORT = Number(process.env.PORT) || 7117;
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', mjs: 'text/javascript; charset=utf-8', webp: 'image/webp', svg: 'image/svg+xml' };
const FILE = /^\/(?:img\/)?[\w-]+\.(html|css|mjs|webp|svg)$/;

createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url ?? '/', 'http://localhost');
    if (pathname === '/api/mcp') return await handleMcp(request, response);
    const path = pathname === '/' ? '/index.html' : pathname;
    const type = FILE.exec(path)?.[1];
    const file = type && await readFile(new URL(`./public${path}`, import.meta.url)).catch(() => null);
    if (!file) return response.writeHead(404).end('Not found');
    response.writeHead(200, { 'content-type': TYPES[type], 'cache-control': 'no-cache' }).end(file);
  } catch (error) {
    console.error(error);
    if (!response.headersSent) response.writeHead(500);
    response.end();
  }
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}`));
