const test = require("node:test");
const assert = require("node:assert");
const { connect, close } = require("../src/config/db");
const { createApp } = require("../src/app");
const { Account } = require("../src/models");

process.env.JWT_SECRET ||= "secret-de-test";

const alice = { email: "alice@test.fr", password: "motdepasse" };
const nouveau = { f_name: "Test", l_name: "User", email: "integration@test.fr", password: "motdepasse" };

let server, base;

test.before(async () => {
  await connect();
  await Account.deleteOne({ email: nouveau.email });
  server = createApp().listen(0);
  base = `http://localhost:${server.address().port}/api/accounts`;
});

test.after(async () => {
  await Account.deleteOne({ email: nouveau.email });
  await new Promise((r) => server.close(r));
  await close();
});

const post = (route, body) =>
  fetch(base + route, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
const me = (cookie) => fetch(base + "/me", { headers: cookie ? { cookie } : {} });
const lireCookie = (res) => res.headers.get("set-cookie").split(";")[0];

test("un compte du seed peut se connecter et lire son profil", async () => {
  const login = await post("/login", alice);
  assert.strictEqual(login.status, 204);

  const res = await me(lireCookie(login));
  assert.strictEqual(res.status, 200);
  const { user } = await res.json();
  assert.strictEqual(user.email, alice.email);
  assert.strictEqual(user.h_pwd, undefined);
});

test("mauvais mot de passe : 401", async () => {
  const res = await post("/login", { ...alice, password: "mauvais-mot-de-passe" });
  assert.strictEqual(res.status, 401);
});

test("register enregistre un mot de passe haché", async () => {
  const res = await post("/register", nouveau);
  assert.strictEqual(res.status, 201);
  assert.strictEqual((await me(lireCookie(res))).status, 200);

  const compte = await Account.findOne({ email: nouveau.email }).select("+h_pwd");
  assert.ok(compte);
  assert.notStrictEqual(compte.h_pwd, nouveau.password);
});

test("email déjà utilisé : 409", async () => {
  const res = await post("/register", { ...nouveau, email: alice.email });
  assert.strictEqual(res.status, 409);
});

test("/me sans cookie : 401", async () => {
  assert.strictEqual((await me()).status, 401);
});

test("logou t vide le cookie", async () => {
  const res = await post("/logout", {});
  assert.strictEqual(res.status, 204);
  assert.strictEqual(lireCookie(res), "token=");
});