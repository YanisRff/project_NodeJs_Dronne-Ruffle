const test = require("node:test");
const assert = require("node:assert");
const { createServer } = require("../index.js");

async function startServer() {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));   // port 0 = port éphémère libre
  const base = `http://localhost:${server.address().port}`;
  return { server, base };
}

test("GET / returns a welcome message", async (t) => {
  const { server, base } = await startServer();
  t.after(() => new Promise((r) => server.close(r)));

  const res = await fetch(base + "/");
  const body = await res.json();
  assert.strictEqual(res.status, 200);
  assert.ok(body.message);
});

test("GET /health returns a healthy status", async (t) => {
  const { server, base } = await startServer();
  t.after(() => new Promise((r) => server.close(r)));

  const res = await fetch(base + "/health");
  const body = await res.json();
  assert.strictEqual(res.status, 200);
  assert.strictEqual(body.status, "ok");
});

test("unknown paths return 404", async (t) => {
  const { server, base } = await startServer();
  t.after(() => new Promise((r) => server.close(r)));

  const res = await fetch(base + "/inexistant");
  assert.strictEqual(res.status, 404);
});
