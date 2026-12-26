"use strict";
// Local web server. No packages needed. Run: node server.js
const http = require("http");
const fs = require("fs");
const path = require("path");
const store = require("./lib/store");

const PORT = Number(process.env.PORT) || 4321;
const PUBLIC = path.join(__dirname, "public");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const FIELDS = ["type", "by", "text", "title", "draftId", "alertId", "agent", "options", "kind", "on"];

function reply(res, code, body) {
  res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
}
const snapshot = () => ({ ...store.state(), sync: store.syncStatus() });

const server = http.createServer((req, res) => {
  // Only this computer may talk to the server (blocks other websites in your browser).
  const host = (req.headers.host || "").split(":")[0];
  if (!["localhost", "127.0.0.1"].includes(host)) return reply(res, 403, { error: "Forbidden" });

  const url = new URL(req.url, "http://localhost");
  if (req.method === "GET" && url.pathname === "/api/state") return reply(res, 200, snapshot());

  if (req.method === "POST" && url.pathname === "/api/event") {
    if (!String(req.headers["content-type"]).startsWith("application/json")) return reply(res, 415, { error: "JSON only" });
    let raw = "";
    req.setEncoding("utf8");
    req.on("data", (c) => { raw += c; if (raw.length > 500000) req.destroy(); });
    req.on("end", () => {
      try {
        const body = JSON.parse(raw);
        const input = {};
        for (const k of FIELDS) if (body[k] !== undefined) input[k] = body[k];
        store.add(input);
        reply(res, 200, snapshot());
      } catch (err) {
        reply(res, 400, { error: err.message });
      }
    });
    return;
  }

  const name = url.pathname === "/" ? "index.html" : path.basename(url.pathname);
  fs.readFile(path.join(PUBLIC, name), (err, data) => {
    if (err) return reply(res, 404, { error: "Not found" });
    res.writeHead(200, { "Content-Type": (TYPES[path.extname(name)] || "application/octet-stream") + "; charset=utf-8" });
    res.end(data);
  });
});

server.listen(PORT, "127.0.0.1", () => console.log(`Aether is running: http://localhost:${PORT}`));
setInterval(() => { store.pull(); store.push(); }, 10000);
