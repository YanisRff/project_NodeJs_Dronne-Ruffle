const test = require("node:test");
const assert = require("node:assert");
const service = require("../../src/services/auth.service");
const controller = require("../../src/controllers/auth.controller");

function fausseReponse(t) {
  const res = {};
  for (const nom of ["cookie", "clearCookie", "sendStatus", "json"]) {
    res[nom] = t.mock.fn(() => res);
  }
  return res;
}

for (const [action, statut] of [["register", 201], ["login", 204]]) {
  test(`${action} pose un cookie httpOnly et répond ${statut}`, async (t) => {
    t.mock.method(service, action, async () => "mon-token");
    const res = fausseReponse(t);

    await controller[action]({ body: {} }, res);

    const [nom, valeur, options] = res.cookie.mock.calls[0].arguments;
    assert.deepStrictEqual([nom, valeur], ["token", "mon-token"]);
    assert.strictEqual(options.httpOnly, true);
    assert.strictEqual(options.sameSite, "strict");
    assert.deepStrictEqual(res.sendStatus.mock.calls[0].arguments, [statut]);
  });
}

test("login ne pose aucun cookie si le service échoue", async (t) => {
  t.mock.method(service, "login", async () => { throw new Error("refus"); });
  const res = fausseReponse(t);

  await assert.rejects(controller.login({ body: {} }, res), { message: "refus" });
  assert.strictEqual(res.cookie.mock.callCount(), 0);
});

test("logout supprime le cookie", (t) => {
  const res = fausseReponse(t);
  controller.logout({}, res);
  assert.strictEqual(res.clearCookie.mock.calls[0].arguments[0], "token");
  assert.deepStrictEqual(res.sendStatus.mock.calls[0].arguments, [204]);
});

test("me renvoie le profil de l'utilisateur connecté", async (t) => {
  const get = t.mock.method(service, "getProfile", async () => ({ email: "test@test.fr" }));
  const res = fausseReponse(t);

  await controller.me({ user: { id: "abc123" } }, res);

  assert.deepStrictEqual(get.mock.calls[0].arguments, ["abc123"]);
  assert.deepStrictEqual(res.json.mock.calls[0].arguments, [{ user: { email: "test@test.fr" } }]);
});