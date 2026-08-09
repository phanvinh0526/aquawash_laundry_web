import http from "node:http";
import { Readable } from "node:stream";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import workerEntry from "./dist/server/server.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distClientDir = path.join(__dirname, "dist", "client");
const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? "0.0.0.0";

const nodeRequest = (req) => {
  const forwardedProto = req.headers["x-forwarded-proto"];
  const proto = Array.isArray(forwardedProto) ? forwardedProto[0] : forwardedProto;
  const forwardedHost = req.headers["x-forwarded-host"];
  const rawHost = forwardedHost ?? req.headers.host ?? `${host}:${port}`;
  const requestHost = Array.isArray(rawHost) ? rawHost[0] : rawHost;
  const url = new URL(req.url ?? "/", `${proto ?? "http"}://${requestHost}`);
  const headers = new Headers();

  for (const [key, value] of Object.entries(req.headers)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        headers.append(key, item);
      }
    } else {
      headers.append(key, value);
    }
  }

  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  return new Request(url.href, {
    method: req.method,
    headers,
    ...(hasBody ? { body: req, duplex: "half" } : {}),
  });
};

const sendResponse = async (res, response) => {
  res.statusCode = response.status;
  for (const [name, value] of response.headers) {
    if (name.toLowerCase() === "set-cookie") {
      const existing = res.getHeader(name);
      if (existing) {
        res.setHeader(name, Array.isArray(existing) ? [...existing, value] : [existing, value]);
      } else {
        res.setHeader(name, value);
      }
    } else {
      res.setHeader(name, value);
    }
  }

  if (!response.body) {
    return res.end();
  }

  if (response.body instanceof ReadableStream) {
    Readable.fromWeb(response.body).pipe(res);
    return;
  }

  const buffer = await response.arrayBuffer();
  res.end(Buffer.from(buffer));
};

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", `http://127.0.0.1:${port}`);
    const pathname = url.pathname;

    // Serve static client assets directly from dist/client for common asset paths
    if (
      pathname.startsWith("/assets/") ||
      pathname.startsWith("/favicon") ||
      pathname.startsWith("/styles-") ||
      /\.(js|css|svg|png|jpg|jpeg|gif|ico|woff2?|json)$/.test(pathname)
    ) {
      const rel = pathname.startsWith("/") ? pathname.slice(1) : pathname;
      const fileOnDisk = path.join(distClientDir, rel);
      try {
        const data = await fs.readFile(fileOnDisk);
        const ext = path.extname(fileOnDisk).toLowerCase();
        const map = {
          ".js": "application/javascript",
          ".mjs": "application/javascript",
          ".css": "text/css",
          ".svg": "image/svg+xml",
          ".png": "image/png",
          ".jpg": "image/jpeg",
          ".jpeg": "image/jpeg",
          ".gif": "image/gif",
          ".ico": "image/x-icon",
          ".json": "application/json",
          ".woff": "font/woff",
          ".woff2": "font/woff2",
        };
        const contentType = map[ext] ?? "application/octet-stream";
        res.setHeader("Content-Type", contentType);
        res.statusCode = 200;
        res.end(data);
        return;
      } catch (err) {
        // fallthrough to workerEntry - asset not found on disk
      }
    }

    const request = nodeRequest(req);
    const response = await workerEntry.fetch(request);
    await sendResponse(res, response);
  } catch (error) {
    console.error("[server] Unhandled request error:", error);
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: "Internal Server Error" }));
  }
});

server.listen(port, host, () => {
  console.log(`Server is listening on http://${host}:${port}`);
});
