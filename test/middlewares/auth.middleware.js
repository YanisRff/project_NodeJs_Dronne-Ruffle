const test = require("node:test");
const assert = require("node:assert");
const jwt = require("jsonwebtoken");
const { requireAuth } = require("../../src/middlewares/auth.middleware");

process.env.JWT_SECRET = "secret-de-test";

function executer(t, token) {
  const req = { cookies: { token } };
  const res = {};
  res.status = t.mock.fn(() => res);
  res.json = t.mock.fn(() => res);
  const next = t.mock.fn();
  requireAuth(req, res, next);
  return { req, res, next };
}

test("un token valide laisse passer", (t) => {
  const { req, next } = executer(t, jwt.sign({ sub: "abc123" }, "secret-de-test"));
  assert.deepStrictEqual(req.user, { id: "abc123" });
  assert.strictEqual(next.mock.callCount(), 1);
});

test("un token absent, faux ou expiré donne 401", (t) => {
  const tokens = [
    undefined,
    "nimporte.quoi",
    jwt.sign({ sub: "abc123" }, "autre-secret"),
    jwt.sign({ sub: "abc123" }, "secret-de-test", { expiresIn: -10 }),
  ];

  for (const token of tokens) {
    const { res, next } = executer(t, token);
    assert.deepStrictEqual(res.status.mock.calls[0].arguments, [401]);
    assert.strictEqual(next.mock.callCount(), 0);
  }
});