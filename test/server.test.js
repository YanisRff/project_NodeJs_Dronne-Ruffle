const assert = require('node:assert/strict');
const test = require('node:test');
const { createServer } = require('../index');

async function startServer(t) {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));
  return `http://127.0.0.1:${server.address().port}`;
}

test('GET / returns a welcome message', async (t) => {
  const baseUrl = await startServer(t);
  const response = await fetch(baseUrl);

  assert.equal(response.status, 200);
  assert.equal(await response.text(), 'Hello, world!');
});

test('GET /health returns a healthy status', async (t) => {
  const baseUrl = await startServer(t);
  const response = await fetch(`${baseUrl}/health`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('unknown paths return 404', async (t) => {
  const baseUrl = await startServer(t);
  const response = await fetch(`${baseUrl}/missing`);

  assert.equal(response.status, 404);
  assert.equal(await response.text(), 'Not found');
});
