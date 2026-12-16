const test = require("node:test");
const assert = require("node:assert");
const accounts = require("../../src/repository/account.repository");
const vinyls = require("../../src/repository/vinyls.repository");
const sellspace = require("../../src/repository/sellspace.repository");
const service = require("../../src/services/library.service");

const id = "abc123";
const vinyl_id = "vin456";
const bibliotheque = { library: [vinyl_id] };

test("getLibrary renvoie la bibliothèque du compte", async (t) => {
  const find = t.mock.method(accounts, "findLibraryById", async () => bibliotheque);

  assert.strictEqual(await service.getLibrary(id), bibliotheque);
  assert.deepStrictEqual(find.mock.calls[0].arguments, [id]);
});

test("getLibrary renvoie une erreur 404 si le compte est introuvable", async (t) => {
  t.mock.method(accounts, "findLibraryById", async () => null);
  await assert.rejects(service.getLibrary("inconnu"), { status: 404 });
});

test("addToLibrary ajoute le vinyle au compte", async (t) => {
  const exist = t.mock.method(vinyls, "vinylExist", async () => true);
  const add = t.mock.method(accounts, "addVinyllebyId", async () => bibliotheque);

  assert.strictEqual(await service.addToLibrary(id, { vinyl_id }), bibliotheque);
  assert.deepStrictEqual(exist.mock.calls[0].arguments, [vinyl_id]);
  assert.deepStrictEqual(add.mock.calls[0].arguments, [id, vinyl_id]);
});

test("addToLibrary refuse un vinyle inexistant", async (t) => {
  const add = t.mock.method(accounts, "addVinyllebyId", async () => bibliotheque);
  t.mock.method(vinyls, "vinylExist", async () => false);

  await assert.rejects(service.addToLibrary(id, { vinyl_id: "fake" }), { status: 400 });
  assert.strictEqual(add.mock.callCount(), 0);
});

test("addToLibrary renvoie une erreur 404 si le compte est introuvable", async (t) => {
  t.mock.method(vinyls, "vinylExist", async () => true);
  t.mock.method(accounts, "addVinyllebyId", async () => null);
  await assert.rejects(service.addToLibrary("inconnu", { vinyl_id }), { status: 404 });
});

test("removeFromLibrary retire le vinyle du compte", async (t) => {
  t.mock.method(vinyls, "vinylExist", async () => true);
  const remove = t.mock.method(accounts, "removeVinylFromLibrary", async () => bibliotheque);

  assert.strictEqual(await service.removeFromLibrary(id, { vinyl_id }), bibliotheque);
  assert.deepStrictEqual(remove.mock.calls[0].arguments, [id, vinyl_id]);
});

test("removeFromLibrary refuse un vinyle inexistant", async (t) => {
  const remove = t.mock.method(accounts, "removeVinylFromLibrary", async () => bibliotheque);
  t.mock.method(vinyls, "vinylExist", async () => false);

  await assert.rejects(service.removeFromLibrary(id, { vinyl_id: "fake" }), { status: 400 });
  assert.strictEqual(remove.mock.callCount(), 0);
});

test("removeFromLibrary renvoie une erreur 404 si le compte est introuvable", async (t) => {
  t.mock.method(vinyls, "vinylExist", async () => true);
  t.mock.method(accounts, "removeVinylFromLibrary", async () => null);
  await assert.rejects(service.removeFromLibrary("inconnu", { vinyl_id }), { status: 404 });
});

test("addAndCreateToLibrary crée le vinyle s'il n'existe pas encore", async (t) => {
  t.mock.method(vinyls, "findVinylsByGenreAndArtisteAndAlbum", async () => null);
  const createVinyl = t.mock.method(vinyls, "createVinyl", async () => ({ _id: "nouveau" }));
  t.mock.method(vinyls, "vinylExist", async () => true);
  const add = t.mock.method(accounts, "addVinyllebyId", async () => bibliotheque);

  const details = { artiste: "Artiste", album: "Album", genre: "Rock" };
  await service.addAndCreateToLibrary(id, details);

  assert.deepStrictEqual(createVinyl.mock.calls[0].arguments, [details]);
  assert.deepStrictEqual(add.mock.calls[0].arguments, [id, "nouveau"]);
});

test("addAndCreateToLibrary réutilise le vinyle s'il existe déjà", async (t) => {
  t.mock.method(vinyls, "findVinylsByGenreAndArtisteAndAlbum", async () => ({ _id: vinyl_id }));
  const createVinyl = t.mock.method(vinyls, "createVinyl", async () => ({ _id: "nouveau" }));
  t.mock.method(vinyls, "vinylExist", async () => true);
  const add = t.mock.method(accounts, "addVinyllebyId", async () => bibliotheque);

  const details = { artiste: "Artiste", album: "Album", genre: "Rock" };
  await service.addAndCreateToLibrary(id, details);

  assert.strictEqual(createVinyl.mock.callCount(), 0);
  assert.deepStrictEqual(add.mock.calls[0].arguments, [id, vinyl_id]);
});

test("sellFromLibrary met le vinyle en vente avec prix et état", async (t) => {
  t.mock.method(vinyls, "vinylExist", async () => true);
  const annonce = { vendeur: id, vinylle: vinyl_id, prix: 25, etat: "NEUF" };
  const sell = t.mock.method(sellspace, "sellVinylFromLibrary", async () => annonce);

  assert.strictEqual(await service.sellFromLibrary(id, { vinyl_id, price: 25, etat: "NEUF" }), annonce);
  assert.deepStrictEqual(sell.mock.calls[0].arguments, [id, vinyl_id, 25, "NEUF"]);
});

test("sellFromLibrary refuse un vinyle inexistant", async (t) => {
  const sell = t.mock.method(sellspace, "sellVinylFromLibrary", async () => ({}));
  t.mock.method(vinyls, "vinylExist", async () => false);

  await assert.rejects(service.sellFromLibrary(id, { vinyl_id: "fake", price: 10 }), { status: 400 });
  assert.strictEqual(sell.mock.callCount(), 0);
});