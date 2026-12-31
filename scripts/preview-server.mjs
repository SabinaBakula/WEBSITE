import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { resolve, extname, sep } from "node:path";

const root = resolve(process.argv[2] || "dist/site");
const port = Number(process.argv[3] || 4173);
const mime = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".xml": "application/xml; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".mp4": "video/mp4", ".svg": "image/svg+xml" };
const routes = { "/": "index.html", "/company-policies": "company-policies/index.html", "/thank-you": "thank-you/index.html" };
if (!existsSync(resolve(root, "index.html"))) throw new Error(`Build the website first. Missing ${root}/index.html`);
const server = createServer((req, res) => {
  if (!["GET", "HEAD"].includes(req.method)) { res.writeHead(405, { Allow: "GET, HEAD" }); return res.end(); }
  let path;
  try { path = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname); } catch { res.writeHead(400); return res.end(); }
  if (path === "/index.html") { res.writeHead(301, { Location: "/" }); return res.end(); }
  if (path.endsWith("/") && routes[path.slice(0, -1)]) { res.writeHead(301, { Location: path.slice(0, -1) }); return res.end(); }
  let file = resolve(root, routes[path] || path.replace(/^\/+/, ""));
  if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403); return res.end(); }
  let status = 200;
  if (path === "/404" || path === "/404.html" || !existsSync(file) || !statSync(file).isFile()) { file = resolve(root, "404.html"); status = 404; }
  const size = statSync(file).size;
  const headers = { "Content-Type": mime[extname(file)] || "application/octet-stream", "Content-Length": size, "X-Content-Type-Options": "nosniff", "Cache-Control": extname(file) === ".html" ? "no-cache" : "public, max-age=3600", "Accept-Ranges": "bytes" };
  if (status === 404) headers["X-Robots-Tag"] = "noindex, follow";
  if (path === "/thank-you") headers["X-Robots-Tag"] = "noindex, follow";
  if (status === 200 && req.headers.range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if (!match) { res.writeHead(416, { "Content-Range": `bytes */${size}` }); return res.end(); }
    let start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
    let end = match[1] ? (match[2] ? Number(match[2]) : size - 1) : size - 1;
    end = Math.min(end, size - 1);
    if (start > end || start >= size) { res.writeHead(416, { "Content-Range": `bytes */${size}` }); return res.end(); }
    res.writeHead(206, { ...headers, "Content-Length": end - start + 1, "Content-Range": `bytes ${start}-${end}/${size}` });
    return req.method === "HEAD" ? res.end() : createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(status, headers);
  return req.method === "HEAD" ? res.end() : createReadStream(file).pipe(res);
});
server.listen(port, "127.0.0.1", () => console.log(`Local static preview listening on 127.0.0.1:${port}; directory ${root}`));
