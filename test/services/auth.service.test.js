const test = require("node:test");
const assert = require("node:assert");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const accounts = require("../../src/repository/account.repository");
const service = require("../../src/services/auth.service");

process.env.JWT_SECRET = "secret-de-test";

const nouveau = { f_name: "Test", l_name: "User", email: "test@test.fr", password: "motdepasse" };
const identifiants = { email: "test@test.fr", password: "motdepasse" };
const compte = { id: "abc123", h_pwd: bcrypt.hashSync("motdepasse", 4) };

test("register hache le mot de passe et renvoie un token", async (t) => {
  const create = t.mock.method(accounts, "create", async () => ({ id: "abc123" }));

  const token = await service.register(nouveau);

  const [data] = create.mock.calls[0].arguments;
  assert.strictEqual(data.password, undefined);
  assert.ok(await bcrypt.compare("motdepasse", data.h_pwd));
  assert.strictEqual(jwt.verify(token, "secret-de-test").sub, "abc123");
});

test("register refuse les entrées invalides sans toucher à la base", async (t) => {
  const create = t.mock.method(accounts, "create", async () => ({ id: "x" }));
  const cas = [
    undefined,
    { ...nouveau, email: "" },
    { ...nouveau, f_name: 42 },
    { ...nouveau, password: "court" },
    { ...nouveau, password: "a".repeat(73) },
  ];

  for (const data of cas) {
    await assert.rejects(service.register(data), { status: 400 });
  }
  assert.strictEqual(create.mock.callCount(), 0);
});

test("register traduit les erreurs de la base", async (t) => {
  const erreurs = [
    [{ code: 11000 }, { status: 409 }],
    [{ name: "ValidationError" }, { status: 400 }],
    [{ message: "panne" }, { message: "panne" }],
  ];
  const create = t.mock.method(accounts, "create");

  for (const [erreurBase, attendu] of erreurs) {
    create.mock.mockImplementation(async () => { throw Object.assign(new Error(), erreurBase); });
    await assert.rejects(service.register(nouveau), attendu);
  }
});

test("login renvoie un token et normalise l'email", async (t) => {
  const find = t.mock.method(accounts, "findByEmail", async () => compte);

  const token = await service.login({ ...identifiants, email: "  TEST@Test.fr " });

  assert.deepStrictEqual(find.mock.calls[0].arguments, ["test@test.fr"]);
  assert.strictEqual(jwt.verify(token, "secret-de-test").sub, "abc123");
});

test("login refuse un email inconnu", async (t) => {
  t.mock.method(accounts, "findByEmail", async () => null);
  await assert.rejects(service.login(identifiants), { status: 401 });
});

test("login refuse un mauvais mot de passe", async (t) => {
  t.mock.method(accounts, "findByEmail", async () => compte);
  await assert.rejects(service.login({ ...identifiants, password: "mauvais" }), { status: 401 });
});

test("login refuse une injection NoSQL", async (t) => {
  const find = t.mock.method(accounts, "findByEmail", async () => compte);
  await assert.rejects(service.login({ email: { $ne: null }, password: "x" }), { status: 400 });
  assert.strictEqual(find.mock.callCount(), 0);
});

test("getProfile renvoie le compte ou une erreur 404", async (t) => {
  const find = t.mock.method(accounts, "findById", async () => compte);
  assert.strictEqual(await service.getProfile("abc123"), compte);

  find.mock.mockImplementation(async () => null);
  await assert.rejects(service.getProfile("inconnu"), { status: 404 });
});