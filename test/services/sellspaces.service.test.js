const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { SellSpace } = require("../../src/models");
const service = require("../../src/services/sellspaces.service");

test("service.list appelle SellSpace.find() et retourne la liste", async (t) => {
  const expected = [{ _id: "1", prix: 100 }];
  t.mock.method(SellSpace, "find", async () => expected);

  const result = await service.list();
  assert.deepStrictEqual(result, expected);
});

test("service.findLike lève INVALID_ID (400) si _id est invalide", async (t) => {
  t.mock.method(mongoose, "isValidObjectId", () => false);

  await assert.rejects(
    () => service.findLike({ _id: "bad-id" }),
    (err) => err.message === "INVALID_ID" && err.status === 400
  );
});

test("service.findLike appelle SellSpace.find(data) si _id est valide", async (t) => {
  const validId = "507f1f77bcf86cd799439011";
  const expected = [{ _id: validId, etat: "neuf" }];
  let receivedQuery = null;

  t.mock.method(mongoose, "isValidObjectId", () => true);
  t.mock.method(SellSpace, "find", async (query) => {
    receivedQuery = query;
    return expected;
  });

  const payload = { _id: validId, etat: "neuf" };
  const result = await service.findLike(payload);
  assert.deepStrictEqual(receivedQuery, payload);
  assert.deepStrictEqual(result, expected);
});

test("service.create délègue à SellSpace.create(data)", async (t) => {
  const input = { prix: 2500, etat: "bon" };
  const created = { _id: "507f1f77bcf86cd799439011", ...input };
  let receivedData = null;

  t.mock.method(SellSpace, "create", async (data) => {
    receivedData = data;
    return created;
  });

  const result = await service.create(input);
  assert.deepStrictEqual(receivedData, input);
  assert.deepStrictEqual(result, created);
});

test("service.update lève ID_MISSING (400) si _id est absent", async () => {
  await assert.rejects(
    () => service.update({ prix: 1200 }),
    (err) => err.message === "ID_MISSING" && err.status === 400
  );
});

test("service.update lève INVALID_ID (400) si _id est mal formé", async (t) => {
  t.mock.method(mongoose, "isValidObjectId", () => false);

  await assert.rejects(
    () => service.update({ _id: "123", prix: 1200 }),
    (err) => err.message === "INVALID_ID" && err.status === 400
  );
});

test("service.update appelle SellSpace.findByIdAndUpdate(_id, data)", async (t) => {
  const id = "507f1f77bcf86cd799439011";
  const payload = { _id: id, prix: 1800 };
  const updatedDoc = { ...payload, etat: "bon" };
  let calledArgs = null;

  t.mock.method(mongoose, "isValidObjectId", () => true);
  t.mock.method(SellSpace, "findByIdAndUpdate", async (targetId, data) => {
    calledArgs = { targetId, data };
    return updatedDoc;
  });

  const result = await service.update(payload);
  assert.deepStrictEqual(calledArgs, { targetId: id, data: payload });
  assert.deepStrictEqual(result, updatedDoc);
});

test("service.remove lève sells_ID_MISSING (400) si sells_id est absent", async () => {
  await assert.rejects(
    () => service.remove(undefined, "user-1"),
    (err) => err.message === "sells_ID_MISSING" && err.status === 400
  );
});

test("service.remove lève INVALID_ID (400) si sells_id est mal formé", async (t) => {
  t.mock.method(mongoose, "isValidObjectId", () => false);

  await assert.rejects(
    () => service.remove("invalid", "user-1"),
    (err) => err.message === "INVALID_ID" && err.status === 400
  );
});

test("service.remove lève USER_ID_MISSING (401) si user_id est absent", async (t) => {
  t.mock.method(mongoose, "isValidObjectId", () => true);

  await assert.rejects(
    () => service.remove("507f1f77bcf86cd799439011", undefined),
    (err) => err.message === "USER_ID_MISSING" && err.status === 401
  );
});

test("service.remove lève SELLSPACE_NOT_FOUND (404) si aucun document trouvé", async (t) => {
  t.mock.method(mongoose, "isValidObjectId", () => true);
  t.mock.method(SellSpace, "findById", async () => null);

  await assert.rejects(
    () => service.remove("507f1f77bcf86cd799439011", "user-1"),
    (err) => err.message === "SELLSPACE_NOT_FOUND" && err.status === 404
  );
});

test("service.remove lève FORBIDDEN (403) si user_id n'est pas le vendeur", async (t) => {
  const id = "507f1f77bcf86cd799439011";
  t.mock.method(mongoose, "isValidObjectId", () => true);
  t.mock.method(SellSpace, "findById", async () => ({
    _id: id,
    vendeur: "autre-user",
  }));

  await assert.rejects(
    () => service.remove(id, "user-1"),
    (err) => err.message === "FORBIDDEN" && err.status === 403
  );
});

test("service.remove retourne le document supprimé si trouvé et autorisé", async (t) => {
  const id = "507f1f77bcf86cd799439011";
  const userId = "user-1";
  const existingDoc = { _id: id, vendeur: userId, prix: 900 };

  t.mock.method(mongoose, "isValidObjectId", () => true);
  t.mock.method(SellSpace, "findById", async () => existingDoc);
  t.mock.method(SellSpace, "findByIdAndDelete", async () => existingDoc);

  const result = await service.remove(id, userId);
  assert.deepStrictEqual(result, existingDoc);
});