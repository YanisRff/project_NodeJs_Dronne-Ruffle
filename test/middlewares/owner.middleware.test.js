const test = require("node:test");
const assert = require("node:assert");
const mongoose = require("mongoose");
const account = require("../../src/services/auth.service");
const { checkOwnership } = require("../../src/middlewares/owner.middleware");

function executer(t, {
  body = { _id: "507f1f77bcf86cd799439011" },
  userId = "user-1",
  isValidId = true,
  resource = { userId: "user-1", title: "Mon élément" },
  profile = { role: "user" },
  ownerField,
  findByIdImpl,
  getProfileImpl,
} = {}) {
  t.mock.method(mongoose, "isValidObjectId", () => isValidId);

  const Model = {
    findById: t.mock.fn(
      findByIdImpl ?? (async () => resource)
    ),
  };

  t.mock.method(
    account,
    "getProfile",
    getProfileImpl ?? (async () => profile)
  );

  const middleware = checkOwnership(Model, ownerField);

  const req = {
    body,
    user: { id: userId },
  };
  const res = {};
  res.status = t.mock.fn(() => res);
  res.json = t.mock.fn(() => res);
  const next = t.mock.fn();

  return { Model, req, res, next, middleware };
}

test("un ID invalide renvoie 400", async (t) => {
  const { Model, res, next, middleware } = executer(t, {
    body: { _id: "id-invalide" },
    isValidId: false,
  });

  await middleware(reqOrEmpty(), res, next);

  assert.deepStrictEqual(res.status.mock.calls[0].arguments, [400]);
  assert.deepStrictEqual(res.json.mock.calls[0].arguments, [{ message: "ID invalide" }]);
  assert.strictEqual(Model.findById.mock.callCount(), 0);
  assert.strictEqual(next.mock.callCount(), 0);
});

test("une ressource introuvable renvoie 404", async (t) => {
  const { res, next, middleware } = executer(t, {
    resource: null,
  });

  await middleware(reqOrEmpty(), res, next);

  assert.deepStrictEqual(res.status.mock.calls[0].arguments, [404]);
  assert.deepStrictEqual(res.json.mock.calls[0].arguments, [{ message: "Ressource introuvable" }]);
  assert.strictEqual(next.mock.callCount(), 0);
});

test("le créateur de la ressource peut passer et req.resource est renseigné", async (t) => {
  const resource = { userId: "user-123", nom: "Projet A" };
  const { req, next, middleware } = executer(t, {
    userId: "user-123",
    resource,
    profile: { role: "user" },
  });

  await middleware(req, resDummy(), next);

  assert.strictEqual(req.resource, resource);
  assert.strictEqual(next.mock.callCount(), 1);
  assert.strictEqual(next.mock.calls[0].arguments.length, 0);
});

test("un administrateur peut passer même s'il n'est pas le créateur", async (t) => {
  const resource = { userId: "autre-utilisateur", nom: "Projet B" };
  const { req, next, middleware } = executer(t, {
    userId: "admin-1",
    resource,
    profile: { role: "admin" },
  });

  await middleware(req, resDummy(), next);

  assert.strictEqual(req.resource, resource);
  assert.strictEqual(next.mock.callCount(), 1);
});

test("un champ propriétaire personnalisé (ownerField) est pris en compte", async (t) => {
  const resource = { authorId: "user-42", titre: "Article" };
  const { req, next, middleware } = executer(t, {
    userId: "user-42",
    resource,
    ownerField: "authorId",
  });

  await middleware(req, resDummy(), next);

  assert.strictEqual(req.resource, resource);
  assert.strictEqual(next.mock.callCount(), 1);
});

test("ni créateur ni admin renvoie 403", async (t) => {
  const { req, res, next, middleware } = executer(t, {
    userId: "user-2",
    resource: { userId: "user-1" },
    profile: { role: "user" },
  });

  await middleware(req, res, next);

  assert.deepStrictEqual(res.status.mock.calls[0].arguments, [403]);
  assert.deepStrictEqual(res.json.mock.calls[0].arguments, [
    { error: "Accès refusé : vous n'êtes ni le créateur, ni un administrateur" },
  ]);
  assert.strictEqual(next.mock.callCount(), 0);
});

test("une erreur inattendue est transmise à next(error)", async (t) => {
  const erreurDb = new Error("Erreur base de données");
  const { res, next, middleware } = executer(t, {
    findByIdImpl: async () => {
      throw erreurDb;
    },
  });

  await middleware(reqOrEmpty(), res, next);

  assert.strictEqual(res.status.mock.callCount(), 0);
  assert.strictEqual(next.mock.callCount(), 1);
  assert.strictEqual(next.mock.calls[0].arguments[0], erreurDb);
});

function reqOrEmpty() {
  return {
    body: { _id: "507f1f77bcf86cd799439011" },
    user: { id: "user-1" },
  };
}

function resDummy() {
  return {};
}

const { Offre, SellSpace } = require("../../src/models");

function createMiddlewareMocks() {
  const ctx = {
    req: { body: {}, user: { id: "507f1f77bcf86cd799439011" } },
    res: {
      statusCode: null,
      body: null,
      status(code) { this.statusCode = code; return this; },
      json(payload) { this.body = payload; return this; },
    },
    nextCalled: false,
  };
  ctx.next = () => { ctx.nextCalled = true; };
  return ctx;
}

test("checkOwnershipProposition renvoie 400 si req.body.id est invalide", async (t) => {
  t.mock.method(mongoose, "isValidObjectId", () => false);
  const { checkOwnershipProposition } = require("../../src/middlewares/owner.middleware");
  const ctx = createMiddlewareMocks();
  ctx.req.body = { id: "pas-un-objectid" };

  await checkOwnershipProposition(ctx.req, ctx.res, ctx.next);

  assert.strictEqual(ctx.res.statusCode, 400);
  assert.strictEqual(ctx.nextCalled, false);
});

test("checkOwnershipProposition renvoie 403 si l'offre est introuvable", async (t) => {
  t.mock.method(mongoose, "isValidObjectId", () => true);
  t.mock.method(Offre, "findById", async () => null);
  const { checkOwnershipProposition } = require("../../src/middlewares/owner.middleware");
  const ctx = createMiddlewareMocks();
  ctx.req.body = { id: "507f1f77bcf86cd799439019" };

  await checkOwnershipProposition(ctx.req, ctx.res, ctx.next);

  assert.strictEqual(ctx.res.statusCode, 403);
  assert.strictEqual(ctx.nextCalled, false);
});

test("checkOwnershipProposition renvoie 403 si la proposition est introuvable", async (t) => {
  t.mock.method(mongoose, "isValidObjectId", () => true);
  t.mock.method(Offre, "findById", async () => ({ proposition: "507f1f77bcf86cd799439013" }));
  t.mock.method(SellSpace, "findById", async () => null);
  const { checkOwnershipProposition } = require("../../src/middlewares/owner.middleware");
  const ctx = createMiddlewareMocks();

  await checkOwnershipProposition(ctx.req, ctx.res, ctx.next);

  assert.strictEqual(ctx.res.statusCode, 403);
  assert.strictEqual(ctx.nextCalled, false);
});

test("checkOwnershipProposition renvoie 403 si l'utilisateur n'est pas le vendeur", async (t) => {
  t.mock.method(mongoose, "isValidObjectId", () => true);
  t.mock.method(Offre, "findById", async () => ({ proposition: "507f1f77bcf86cd799439013" }));
  t.mock.method(SellSpace, "findById", async () => ({
    vendeur: { equals: (id) => id === "autre-user" },
  }));
  const { checkOwnershipProposition } = require("../../src/middlewares/owner.middleware");
  const ctx = createMiddlewareMocks();

  await checkOwnershipProposition(ctx.req, ctx.res, ctx.next);

  assert.strictEqual(ctx.res.statusCode, 403);
  assert.strictEqual(ctx.nextCalled, false);
});

test("checkOwnershipProposition appelle next() si l'utilisateur est le vendeur", async (t) => {
  const userId = "507f1f77bcf86cd799439011";
  t.mock.method(mongoose, "isValidObjectId", () => true);
  t.mock.method(Offre, "findById", async () => ({ proposition: "507f1f77bcf86cd799439013" }));
  t.mock.method(SellSpace, "findById", async () => ({
    vendeur: { equals: (id) => id === userId },
  }));
  const { checkOwnershipProposition } = require("../../src/middlewares/owner.middleware");
  const ctx = createMiddlewareMocks();
  ctx.req.body = { id: "507f1f77bcf86cd799439019" };

  await checkOwnershipProposition(ctx.req, ctx.res, ctx.next);

  assert.strictEqual(ctx.res.statusCode, null);
  assert.strictEqual(ctx.nextCalled, true);
});