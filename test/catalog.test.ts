import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { classify, valid } from "../app/catalog";
import { safe, read, refresh, today } from "../server/catalog";
import { disk } from "../server/storage";
import { createApp } from "../server/http";
import type { AddressInfo } from "node:net";
test("validate imported project names and classify", () => {
  assert.ok(valid("sample/hello-world"));
  for (const path of [
    "../../file",
    "x/..",
    "a/b/c",
    "https://example.com",
    "a/<x>",
  ])
    assert.equal(valid(path), false);
  assert.equal(classify("PDF research"), "科研文档");
});
test("drop incomplete entries, external descriptions and extra fields", () => {
  const row = {
    n: "example/tools",
    a: 1,
    b: 3,
    l: "Python",
    c: "科研文档",
    d: "external",
    email: "example",
    t: "science",
  };
  const out = safe({
    date: today(),
    sources: 8,
    rows: [row, { ...row, approx: true }, { ...row, a: -1 }],
  });
  assert.equal(out.rows.length, 1);
  assert.ok(!JSON.stringify(out).includes("external"));
  assert.ok(!("email" in out.rows[0]));
});
test("8 searches, deduplication, week delta, retry and previous snapshot", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "starscope-test-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const store = disk(dir);
  const date = new Date(Date.parse(today()) - 7 * 86400000)
    .toISOString()
    .slice(0, 10);
  const prev = {
    date,
    sources: 8,
    rows: [{ n: "org/p0", a: 120, b: 1, c: "工具", l: "Go", d: "" }],
  };
  await store.put("current.json", JSON.stringify(prev));
  await assert.rejects(
    refresh(store, async () => new Response(null, { status: 429 })),
  );
  await assert.rejects(
    refresh(store, async () =>
      Response.json({ incomplete_results: true, items: [{}] }),
    ),
  );
  assert.deepEqual(await read(store), prev);
  let queries = 0;
  const result = await refresh(store, async () => {
    queries++;
    const items = Array.from({ length: 100 }, (_, i) => ({
      full_name: "org/p" + i,
      stargazers_count: 150,
      forks_count: 2,
      topics: ["ai-tools"],
    }));
    return Response.json({
      items: [
        ...items,
        {
          full_name: "org/hidden",
          private: true,
          stargazers_count: 12,
          forks_count: 1,
        },
      ],
    });
  });
  assert.equal(queries, 8);
  assert.equal(result.rows.length, 100);
  assert.equal(result.rows[0].g, 30);
  assert.equal(result.rows[1].g, undefined);
  assert.deepEqual(await (await store.get("previous.json"))?.json(), prev);
  await refresh(store, async () => {
    throw Error("already up to date");
  });
});
test("public HTTP endpoints are read only and aggregate views", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "starscope-web-"));
  const server = createApp(disk(dir));
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(async () => {
    server.close();
    await rm(dir, { recursive: true, force: true });
  });
  const base = "http://127.0.0.1:" + (server.address() as AddressInfo).port;
  for (const path of ["/", "/app.js", "/app.css", "/orbit.svg", "/favicon.svg"])
    assert.equal((await fetch(base + path)).status, 200);
  const s = await (await fetch(base + "/api/catalog")).json();
  assert.ok(s.sample && s.rows.length);
  for (const path of ["/api/catalog", "/api/register", "/api/mirror/grant"])
    assert.equal((await fetch(base + path, { method: "POST" })).status, 405);
  for (const path of ["/server/main.ts", "/.state/current.json", "/.env"])
    assert.equal((await fetch(base + path)).status, 404);
  assert.deepEqual(await (await fetch(base + "/api/stats")).json(), {
    today: 1,
    total: 1,
  });
});
