const test = require("node:test");
const assert = require("node:assert/strict");
const offresRepo = require("../../src/repository/offres.repository");
const sellspaceRepo = require("../../src/repository/sellspace.repository");
const libraryService = require("../../src/services/library.service");
const service = require("../../src/services/offres.service");

const ID_VENDEUR = "507f1f77bcf86cd799439011";
const ID_OFFRE = "507f1f77bcf86cd799439012";
const ID_PROPOSITION = "507f1f77bcf86cd799439013";
const ID_VINYLLE = "507f1f77bcf86cd799439014";
const ID_ACHETEUR = "507f1f77bcf86cd799439015";

const fakeOffre = {
  _id: ID_OFFRE,
  new_prix: 1200,
  proposition: ID_PROPOSITION,
  buyeur: ID_ACHETEUR,
};

const fakeProposition = {
  _id: ID_PROPOSITION,
  vendeur: ID_VENDEUR,
  vinylle: ID_VINYLLE,
  etat: "bon",
  prix: 1500,
};

function mockOffreEtProposition(t, offre = fakeOffre, proposition = fakeProposition) {
  t.mock.method(offresRepo, "findOffreById", async () => offre);
  t.mock.method(sellspaceRepo, "findPropositionById", async () => proposition);
}

// ---------------------------------------------------------------------------
// accept
// ---------------------------------------------------------------------------

test("service.accept lève 400 si l'ID utilisateur est manquant", async () => {
  await assert.rejects(
    () => service.accept(undefined, { offre_id: ID_OFFRE }),
    (err) => err.message === "ID manquant" && err.status === 400
  );
});

test("service.accept lève 400 si offre_id est manquant", async () => {
  await assert.rejects(
    () => service.accept(ID_VENDEUR, {}),
    (err) => err.message === "ID d'offre manquant" && err.status === 400
  );
});

test("service.accept lève 404 si l'offre est introuvable", async (t) => {
  t.mock.method(offresRepo, "findOffreById", async () => null);

  await assert.rejects(
    () => service.accept(ID_VENDEUR, { offre_id: ID_OFFRE }),
    (err) => err.message === "Offre introuvable" && err.status === 404
  );
});

test("service.accept lève 404 si la proposition est introuvable", async (t) => {
  t.mock.method(offresRepo, "findOffreById", async () => fakeOffre);
  t.mock.method(sellspaceRepo, "findPropositionById", async () => null);

  await assert.rejects(
    () => service.accept(ID_VENDEUR, { offre_id: ID_OFFRE }),
    (err) => err.message === "Proposition introuvable" && err.status === 404
  );
});

test("service.accept transfère le vinyle, supprime offre et proposition", async (t) => {
  mockOffreEtProposition(t);
  const addMock = t.mock.method(libraryService, "addToLibrary", async () => ({}));
  const removeMock = t.mock.method(libraryService, "removeFromLibrary", async () => ({}));
  const deleteOffreMock = t.mock.method(offresRepo, "deleteOffreById", async () => fakeOffre);
  const deletePropMock = t.mock.method(sellspaceRepo, "deletePropositionById", async () => fakeProposition);
  t.mock.method(offresRepo, "fullDetails", async () => null);

  await service.accept(ID_VENDEUR, { offre_id: ID_OFFRE });

  // Le vinyle est ajouté à l'acheteur (offre.buyeur)
  assert.strictEqual(addMock.mock.callCount(), 1);
  const addArgs = addMock.mock.calls[0].arguments;
  assert.strictEqual(addArgs[0], ID_ACHETEUR);
  assert.deepStrictEqual(addArgs[1], { vinyl_id: ID_VINYLLE });

  // Le vinyle est retiré du vendeur (l'utilisateur courant)
  assert.strictEqual(removeMock.mock.callCount(), 1);
  const removeArgs = removeMock.mock.calls[0].arguments;
  assert.strictEqual(removeArgs[0], ID_VENDEUR);
  assert.deepStrictEqual(removeArgs[1], { vinyl_id: ID_VINYLLE });

  assert.strictEqual(deleteOffreMock.mock.calls[0].arguments[0], ID_OFFRE);
  assert.strictEqual(String(deletePropMock.mock.calls[0].arguments[0]), String(fakeProposition._id));
});

test("service.accept retourne le résultat de fullDetails(offre_id)", async (t) => {
  mockOffreEtProposition(t);
  t.mock.method(libraryService, "addToLibrary", async () => ({}));
  t.mock.method(libraryService, "removeFromLibrary", async () => ({}));
  t.mock.method(offresRepo, "deleteOffreById", async () => fakeOffre);
  t.mock.method(sellspaceRepo, "deletePropositionById", async () => fakeProposition);
  const fullMock = t.mock.method(offresRepo, "fullDetails", async () => ({ _id: ID_OFFRE }));

  const result = await service.accept(ID_VENDEUR, { offre_id: ID_OFFRE });

  assert.strictEqual(fullMock.mock.calls[0].arguments[0], ID_OFFRE);
  assert.deepStrictEqual(result, { _id: ID_OFFRE });
});

// ---------------------------------------------------------------------------
// refuse
// ---------------------------------------------------------------------------

test("service.refuse lève 400 si l'ID utilisateur est manquant", async () => {
  await assert.rejects(
    () => service.refuse(undefined, { offre_id: ID_OFFRE }),
    (err) => err.message === "ID manquant" && err.status === 400
  );
});

test("service.refuse lève 400 si offre_id est manquant", async () => {
  await assert.rejects(
    () => service.refuse(ID_VENDEUR, {}),
    (err) => err.message === "ID d'offre manquant" && err.status === 400
  );
});

test("service.refuse lève 404 si l'offre est introuvable", async (t) => {
  t.mock.method(offresRepo, "findOffreById", async () => null);

  await assert.rejects(
    () => service.refuse(ID_VENDEUR, { offre_id: ID_OFFRE }),
    (err) => err.message === "Offre introuvable" && err.status === 404
  );
});

test("service.refuse supprime l'offre sans toucher aux bibliothèques ni à la proposition", async (t) => {
  t.mock.method(offresRepo, "findOffreById", async () => fakeOffre);
  const deleteMock = t.mock.method(offresRepo, "deleteOffreById", async () => fakeOffre);
  t.mock.method(offresRepo, "fullDetails", async () => null);
  const addMock = t.mock.method(libraryService, "addToLibrary", async () => ({}));
  const removeMock = t.mock.method(libraryService, "removeFromLibrary", async () => ({}));
  const deletePropMock = t.mock.method(sellspaceRepo, "deletePropositionById", async () => fakeProposition);

  await service.refuse(ID_VENDEUR, { offre_id: ID_OFFRE });

  assert.strictEqual(deleteMock.mock.calls[0].arguments[0], ID_OFFRE);
  assert.strictEqual(addMock.mock.callCount(), 0);
  assert.strictEqual(removeMock.mock.callCount(), 0);
  assert.strictEqual(deletePropMock.mock.callCount(), 0);
});

// ---------------------------------------------------------------------------
// info
// ---------------------------------------------------------------------------

test("service.info lève 400 si offre_id est manquant", async () => {
  await assert.rejects(
    () => service.info({}),
    (err) => err.message === "ID d'offre manquant" && err.status === 400
  );
});

test("service.info lève 404 si l'offre est introuvable", async (t) => {
  t.mock.method(offresRepo, "findOffreById", async () => null);

  await assert.rejects(
    () => service.info({ offre_id: ID_OFFRE }),
    (err) => err.message === "Offre introuvable" && err.status === 404
  );
});

test("service.info retourne le résultat de fullDetails(offre_id)", async (t) => {
  const details = { _id: ID_OFFRE, new_prix: 1200, proposition: fakeProposition };
  t.mock.method(offresRepo, "findOffreById", async () => fakeOffre);
  const fullMock = t.mock.method(offresRepo, "fullDetails", async () => details);

  const result = await service.info({ offre_id: ID_OFFRE });

  assert.strictEqual(fullMock.mock.calls[0].arguments[0], ID_OFFRE);
  assert.deepStrictEqual(result, details);
});