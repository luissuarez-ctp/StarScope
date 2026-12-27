import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { safe, read, today, type Storage } from "./catalog";
const files = new Map([
  ["/", "text/html"],
  ["/app.css", "text/css"],
  ["/app.js", "text/javascript"],
  ["/favicon.svg", "image/svg+xml"],
  ["/orbit.svg", "image/svg+xml"],
]);
export function createApp(storage: Storage) {
  let writes = Promise.resolve();
  const stats = async () =>
    (await (await storage.get("daily.json"))?.json<Record<string, number>>()) ||
    {};
  return createServer(async (req, res) => {
    const path = req.url?.split("?")[0] || "/";
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
    );
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-store");
    function json(obj: unknown) {
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(obj));
    }
    if (!["GET", "HEAD"].includes(req.method || "")) {
      res.writeHead(405, { Allow: "GET, HEAD" });
      res.end();
      return;
    }
    try {
      if (path === "/api/catalog") {
        const current = await read(storage);
        return json(
          current.rows.length
            ? safe(current)
            : JSON.parse(await readFile("server/sample.json", "utf8")),
        );
      }
      if (path === "/api/stats") {
        await writes;
        const records = await stats();
        return json({
          today: records[today()] || 0,
          total: Object.values(records).reduce((a, b) => a + b, 0),
        });
      }
      const type = files.get(path);
      if (!type) {
        res.writeHead(404);
        res.end();
        return;
      }
      const body = await readFile(
        "dist/" + (path === "/" ? "index.html" : path.slice(1)),
      );
      if (path === "/" && req.method === "GET") {
        writes = writes
          .then(async () => {
            const d = today(),
              counts = await stats();
            counts[d] = (counts[d] || 0) + 1;
            await storage.put("daily.json", JSON.stringify(counts));
          })
          .catch(() => {
            console.warn("Could not update daily counters.");
          });
      }
      res.writeHead(200, { "Content-Type": type + "; charset=utf-8" });
      res.end(body);
    } catch {
      res.writeHead(503);
      res.end("Data unavailable");
    }
  });
}
