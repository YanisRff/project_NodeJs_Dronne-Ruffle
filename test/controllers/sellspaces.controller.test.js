const test = require("node:test");
const assert = require("node:assert/strict");
const service = require("../../src/services/sellspaces.service");
const controller = require("../../src/controllers/sellspaces.controller");

function createMockRes() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test("getSellSpaces sans critères appelle service.list et renvoie 200", async (t) => {
  const items = [{ _id: "1", prix: 1200 }];
  const listMock = t.mock.method(service, "list", async () => items);
  const findLikeMock = t.mock.method(service, "findLike", async () => {
    throw new Error("findLike ne doit pas être appelé");
  });

  const req = { body: {} };
  const res = createMockRes();
  await controller.getSellSpaces(req, res);

  assert.strictEqual(listMock.mock.callCount(), 1);
  assert.strictEqual(findLikeMock.mock.callCount(), 0);
  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(res.body, items);
});

test("getSellSpaces avec critères appelle service.findLike et renvoie 200 si trouvé", async (t) => {
  const criteria = { etat: "neuf" };
  const items = [{ _id: "1", etat: "neuf" }];
  let receivedCriteria = null;

  t.mock.method(service, "findLike", async (body) => {
    receivedCriteria = body;
    return items;
  });

  const req = { body: criteria };
  const res = createMockRes();
  await controller.getSellSpaces(req, res);

  assert.deepStrictEqual(receivedCriteria, criteria);
  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(res.body, items);
});

test("getSellSpaces avec critères renvoie 404 si aucun résultat", async (t) => {
  t.mock.method(service, "findLike", async () => []);

  const req = { body: { etat: "introuvable" } };
  const res = createMockRes();
  await controller.getSellSpaces(req, res);

  assert.strictEqual(res.statusCode, 404);
  assert.deepStrictEqual(res.body, { error: "Not found" });
});

test("create appelle service.create avec vendeur et renvoie 201", async (t) => {
  const payload = { prix: 2200, etat: "bon" };
  const userId = "user-123";
  const expectedData = { ...payload, vendeur: userId };
  const created = { _id: "10", ...expectedData };

  t.mock.method(service, "create", async (body) => {
    assert.deepStrictEqual(body, expectedData);
    return created;
  });

  const req = { body: payload, user: { id: userId } };
  const res = createMockRes();
  await controller.create(req, res);

  assert.strictEqual(res.statusCode, 201);
  assert.deepStrictEqual(res.body, created);
});

test("update appelle service.update avec vendeur et renvoie 200 avec message et data", async (t) => {
  const payload = { _id: "10", prix: 2500 };
  const userId = "user-123";
  const expectedData = { ...payload, vendeur: userId };
  const updated = { ...expectedData, etat: "bon" };

  t.mock.method(service, "update", async (body) => {
    assert.deepStrictEqual(body, expectedData);
    return updated;
  });

  const req = { body: payload, user: { id: userId } };
  const res = createMockRes();
  await controller.update(req, res);

  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(res.body, {
    message: "SellSpace successfully modified",
    data: updated,
  });
});

test("remove appelle service.remove(req.body._id, req.user.id) et renvoie 200", async (t) => {
  const deleted = { _id: "10", prix: 2500 };
  const userId = "user-123";
  let receivedArgs = null;

  t.mock.method(service, "remove", async (id, uid) => {
    receivedArgs = { id, uid };
    return deleted;
  });

  const req = { body: { _id: "10" }, user: { id: userId } };
  const res = createMockRes();
  await controller.remove(req, res);

  assert.deepStrictEqual(receivedArgs, { id: "10", uid: userId });
  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(res.body, {
    message: "SellSpace successfully deleted",
    data: deleted,
  });
});

test("remove renvoie le status et le message d'erreur levé par le service", async (t) => {
  const err = new Error("SELLSPACE_NOT_FOUND");
  err.status = 404;

  t.mock.method(service, "remove", async () => {
    throw err;
  });

  const req = { body: { _id: "999" }, user: { id: "user-123" } };
  const res = createMockRes();
  await controller.remove(req, res);

  assert.strictEqual(res.statusCode, 404);
  assert.deepStrictEqual(res.body, { error: "SELLSPACE_NOT_FOUND" });
});