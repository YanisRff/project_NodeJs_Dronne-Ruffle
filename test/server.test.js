const test = require("node:test");
const assert = require("node:assert");
const { createApp } = require("../src/app");

async function startApp() {
  const server = createApp().listen(0);          // port éphémère libre
  await new Promise((r) => server.once("listening", r));
  return server;
}

test("GET / returns a welcome message", async (t) => {
  const server = await startApp();
  t.after(() => new Promise((r) => server.close(r)));
  const base = `http://localhost:${server.address().port}`;

  const res = await fetch(base + "/");
  assert.strictEqual(res.status, 200);
  assert.ok((await res.json()).message);
});

test("GET /health returns a healthy status", async (t) => {
  const server = await startApp();
  t.after(() => new Promise((r) => server.close(r)));
  const base = `http://localhost:${server.address().port}`;

  const res = await fetch(base + "/health");
  assert.strictEqual(res.status, 200);
  assert.strictEqual((await res.json()).status, "ok");
});

test("unknown paths return 404", async (t) => {
  const server = await startApp();
  t.after(() => new Promise((r) => server.close(r)));
  const base = `http://localhost:${server.address().port}`;

  const res = await fetch(base + "/inexistant");
  assert.strictEqual(res.status, 404);
});