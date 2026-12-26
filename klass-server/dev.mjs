// Runs the site and the KAAKlass server on this computer:  node klass-server/dev.mjs
// On Windows MathKAA-lokal.bat does the same with a double click; --open also opens the browser.
// Open http://localhost:5200 . Nothing goes to the internet, and Cloudflare is not needed.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { readFile, realpath } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { openDatabase } from "./local-db.mjs";
import worker from "./worker.mjs";

// The real path, because each requested file is compared with it: Windows can name one folder in two ways.
const SITE = realpathSync.native(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));
const LOCAL = path.join(SITE, "klass-server", ".local");
const CONFIG = "/core/klass-server-config.js";
const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".ico": "image/x-icon",
  ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf", ".mp3": "audio/mpeg", ".mp4": "video/mp4",
  ".wasm": "application/wasm", ".pdf": "application/pdf", ".txt": "text/plain; charset=utf-8", ".csv": "text/csv; charset=utf-8"
};

function localSecret() {
  mkdirSync(LOCAL, { recursive: true });
  const file = path.join(LOCAL, "pepper");
  if (!existsSync(file)) writeFileSync(file, randomBytes(32).toString("hex"), { mode: 0o600 });
  return readFileSync(file, "utf8").trim();
}

async function sendFile(pathname, response) {
  const send = (status, type, content) => {
    response.writeHead(status, { "Content-Type": type, "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff" });
    response.end(content);
  };
  const missing = () => send(404, "text/plain; charset=utf-8", "404");
  if (pathname === CONFIG) {
    return send(200, MIME[".js"], `window.MATHKAA_KLASS_API = "/api";\nwindow.MATHKAA_KLASS_DEV_LOGIN = true;\nwindow.MATHKAA_GOOGLE_CLIENT_ID = "";\nwindow.MATHKAA_ADMIN_CONTACT = "";\n`);
  }
  let relative;
  try { relative = decodeURIComponent(pathname); } catch { return missing(); }
  if (relative.endsWith("/")) relative += "index.html";
  // Hidden files hold the repository's history and local secrets, so they are never served.
  if (relative.includes("\0") || relative.split(/[\\/]/).some(part => part.startsWith("."))) return missing();
  try {
    const file = await realpath(path.join(SITE, relative));
    if (!file.startsWith(SITE + path.sep)) return missing();
    send(200, MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream", await readFile(file));
  } catch { missing(); }
}

export function startLocalServer({ port = 5200, database = path.join(LOCAL, "klass.sqlite"), settings = {} } = {}) {
  const pepper = settings.PEPPER ?? localSecret();
  const db = openDatabase(database);
  const env = { DB: db, PEPPER: pepper, DEV_LOGIN: "1", ADMIN_SUBS: "dev-admin", ALLOWED_ORIGINS: "", ...settings };
  const server = createServer(async (incoming, response) => {
    try {
      // The address comes from this server, not from the Host header, which any page can fake by DNS.
      const { port: actual } = server.address();
      const host = incoming.headers.host ?? "";
      if (![`localhost:${actual}`, `127.0.0.1:${actual}`].includes(host)) {
        response.writeHead(403).end();
        return;
      }
      const url = new URL(incoming.url, `http://${host}`);
      if (!url.pathname.startsWith("/api/")) return await sendFile(url.pathname, response);
      const headers = new Headers();
      for (const [name, value] of Object.entries(incoming.headers)) headers.set(name, String(value));
      headers.set("CF-Connecting-IP", incoming.socket.remoteAddress);
      const withBody = !["GET", "HEAD", "OPTIONS"].includes(incoming.method);
      const answer = await worker.fetch(new Request(url, {
        method: incoming.method, headers, ...(withBody ? { body: incoming, duplex: "half" } : {})
      }), env);
      response.writeHead(answer.status, Object.fromEntries(answer.headers));
      response.end(await answer.text());
    } catch (error) {
      console.error(error);
      if (!response.headersSent) response.writeHead(500);
      response.end();
    }
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => resolve({
      url: `http://localhost:${server.address().port}`, env,
      close: () => new Promise(done => { server.closeAllConnections(); server.close(() => { db.close(); done(); }); })
    }));
  });
}

function openBrowser(url) {
  const [command, ...args] = { win32: ["cmd", "/c", "start", "", url], darwin: ["open", url] }[process.platform] ?? ["xdg-open", url];
  // Without a browser to open, the address is still on the screen.
  spawn(command, args, { stdio: "ignore", detached: true }).on("error", () => {}).unref();
}

// A second double click finds MathKAA already running.
const isRunning = url => fetch(`${url}/api/health`).then(async answer => (await answer.json()).ok === true).catch(() => false);

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const port = Number(process.env.PORT) || 5200;
  const open = process.argv.includes("--open");
  try {
    const { url } = await startLocalServer({ port });
    console.log(`\n  MathKAA iske tústi: ${url}/#klass\n\n  Bul aynanı jappań: jabılsa, sayt toqtaydı. Toqtatıw ushın Ctrl+C basıń.\n  Maǵlıwmatlar: klass-server/.local/klass.sqlite\n`);
    if (open) openBrowser(`${url}/#klass`);
  } catch (error) {
    const url = `http://localhost:${port}`;
    if (error.code === "EADDRINUSE" && await isRunning(url)) {
      console.log(`\n  MathKAA aldın iske túsken: ${url}/#klass\n`);
      if (open) openBrowser(`${url}/#klass`);
    } else {
      console.error(error.code === "EADDRINUSE" ? `\n  ${port}-port bánt. Basqa port beriń: PORT=5300\n` : error);
      process.exitCode = 1;
    }
  }
}
