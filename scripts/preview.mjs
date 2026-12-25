import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const distDir = join(root, "dist");
const port = Number(process.env.PORT || 4174);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon",
};

async function loadRedirects() {
  try {
    const raw = await readFile(join(distDir, "_redirects"), "utf8");
    const map = new Map();
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const [from, to, code] = trimmed.split(/\s+/);
      if (from && to) map.set(from, { to, code: Number(code) || 301 });
    }
    return map;
  } catch {
    return new Map();
  }
}

async function resolveFile(pathname) {
  const safePath = normalize(decodeURIComponent(pathname)).replace(/^(\.\.(\/|\\|$))+/, "");
  const candidate = join(distDir, safePath);
  if (!candidate.startsWith(distDir)) return null;

  try {
    const info = await stat(candidate);
    if (info.isDirectory()) {
      const idx = join(candidate, "index.html");
      await stat(idx);
      return idx;
    }
    return candidate;
  } catch {
    try {
      const idx = join(candidate, "index.html");
      await stat(idx);
      return idx;
    } catch {
      return null;
    }
  }
}

const redirects = await loadRedirects();

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || "/", `http://127.0.0.1:${port}`);
  const pathname = reqUrl.pathname;

  if (redirects.has(pathname)) {
    const target = redirects.get(pathname);
    res.writeHead(target.code, { Location: target.to });
    res.end();
    return;
  }

  const filePath = await resolveFile(pathname);
  if (!filePath) {
    try {
      const body = await readFile(join(distDir, "404.html"));
      res.writeHead(404, { "Content-Type": MIME[".html"] });
      res.end(req.method === "HEAD" ? undefined : body);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
    }
    return;
  }

  const ext = extname(filePath);
  const body = await readFile(filePath);
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  res.end(req.method === "HEAD" ? undefined : body);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Previewing wongkoo-site at http://127.0.0.1:${port}/`);
});
