const test = require("node:test");
const assert = require("node:assert");
const service = require("../../src/services/library.service");
const controller = require("../../src/controllers/library.controller");

function fausseReponse(t) {
  const res = {};
  for (const nom of ["cookie", "clearCookie", "sendStatus", "json"]) {
    res[nom] = t.mock.fn(() => res);
  }
  return res;
}

const req = () => ({ user: { id: "abc123" }, body: {} });

test("getLibrary renvoie la bibliothèque de l'utilisateur connecté", async (t) => {
  const get = t.mock.method(service, "getLibrary", async () => ["vin456"]);
  const res = fausseReponse(t);

  await controller.getLibrary(req(), res);

  assert.deepStrictEqual(get.mock.calls[0].arguments, ["abc123"]);
  assert.deepStrictEqual(res.json.mock.calls[0].arguments, [{ library: ["vin456"] }]);
});

for (const [action, corps] of [
  ["addToLibrary", { vinyl_id: "vin456" }],
  ["removeFromLibrary", { vinyl_id: "vin456" }],
  ["sellFromLibrary", { vinyl_id: "vin456", price: 25, etat: "NEUF" }],
]) {
  test(`${action} délègue au service et renvoie la bibliothèque`, async (t) => {
    const spy = t.mock.method(service, action, async () => ["vin456"]);
    const res = fausseReponse(t);

    await controller[action]({ user: { id: "abc123" }, body: corps }, res);

    assert.deepStrictEqual(spy.mock.calls[0].arguments, ["abc123", corps]);
    assert.deepStrictEqual(res.json.mock.calls[0].arguments, [{ library: ["vin456"] }]);
  });
}

test("addToLibrary crée le vinyle quand le corps contient 3 champs", async (t) => {
  const add = t.mock.method(service, "addToLibrary", async () => []);
  const addAndCreate = t.mock.method(service, "addAndCreateToLibrary", async () => []);
  const res = fausseReponse(t);
  const corps = { artiste: "Artiste", album: "Album", genre: "Rock" };

  await controller.addToLibrary({ user: { id: "abc123" }, body: corps }, res);

  assert.strictEqual(add.mock.callCount(), 0);
  assert.deepStrictEqual(addAndCreate.mock.calls[0].arguments, ["abc123", corps]);
});

test("addToLibrary utilise addToLibrary pour un corps sans 3 champs", async (t) => {
  const add = t.mock.method(service, "addToLibrary", async () => []);
  const addAndCreate = t.mock.method(service, "addAndCreateToLibrary", async () => []);
  const res = fausseReponse(t);
  const corps = { vinyl_id: "vin456", extra: "champ" };

  await controller.addToLibrary({ user: { id: "abc123" }, body: corps }, res);

  assert.strictEqual(addAndCreate.mock.callCount(), 0);
  assert.deepStrictEqual(add.mock.calls[0].arguments, ["abc123", corps]);
});