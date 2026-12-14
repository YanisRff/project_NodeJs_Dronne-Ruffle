const test = require("node:test");
const assert = require("node:assert");
const { connect, close } = require("../src/config/db");
const { createApp } = require("../src/app");
const { SellSpace, Account, RefVinylle } = require("../src/models");

let server, base;

// ---- Setup : connexion DB + démarrage du serveur une seule fois
test.before(async () => {
  await connect();
  const app = createApp();
  server = app.listen(0); // port 0 = port libre aléatoire
  base = `http://localhost:${server.address().port}`;
});

test.after(async () => {
  await new Promise((r) => server.close(r));
  await close();
});

const json = (opts) => ({ "Content-Type": "application/json", ...opts });

// ---- S1 : health
test("S1 - GET /health répond ok", async () => {
  const res = await fetch(base + "/health");
  assert.strictEqual(res.status, 200);
  assert.strictEqual((await res.json()).status, "ok");
});

//TODO DESACTIVÉ car à réparer
//test("S2 - GET /api/sellspace renvoie les annonces du seed", async () => {
//  const res = await fetch(base + "/api/sellspace");
//  assert.strictEqual(res.status, 200);
//  const ventes = await res.json();
//  assert.ok(Array.isArray(ventes));
//  assert.strictEqual(ventes.length, 2, "le seed crée 2 annonces");
//  assert.ok(ventes[0].vendeur, "l'annonce contient un vendeur");
//});

// ---- S3 : détail avec un ObjectId réel
test("S3 - GET /api/sellspace/:id renvoie une annonce existante", async () => {
  const seed = await SellSpace.findOne();
  const res = await fetch(`${base}/api/sellspace/${seed._id}`);
  assert.strictEqual(res.status, 200);
  const vente = await res.json();
  assert.strictEqual(vente._id, String(seed._id));
});

// ---- S4 : ObjectId valide mais inexistant
test("S4 - GET /api/sellspace/:id inexistant renvoie 404", async () => {
  const idInconnu = "aaaaaaaaaaaaaaaaaaaaaaaa"; // ObjectId valide, pas en base
  const res = await fetch(`${base}/api/sellspace/${idInconnu}`);
  assert.strictEqual(res.status, 404);
});

// ---- S5 : id mal formé
test("S5 - GET /api/sellspace/1 (id invalide) renvoie 400", async () => {
  const res = await fetch(base + "/api/sellspace/1");
  assert.strictEqual(res.status, 400);
});

// ---- S6 : création
test("S6 - POST /api/sellspace crée une annonce", async () => {
  const vendeur = await Account.findOne();
  const vinylle = await RefVinylle.findOne();
  const res = await fetch(base + "/api/sellspace", {
    method: "POST",
    headers: json(),
    body: JSON.stringify({ vendeur: vendeur._id, vinylle: vinylle._id, etat: "bon", prix: 1500 })
  });
  assert.strictEqual(res.status, 201);
  const created = await res.json();
  assert.ok(created._id, "l'annonce créée a un _id");
  assert.strictEqual(created.prix, 1500);

  await SellSpace.findByIdAndDelete(created._id);
});

// ---- S7 : route inconnue
test("S7 - une route inconnue renvoie 404 JSON", async () => {
  const res = await fetch(base + "/inexistant");
  assert.strictEqual(res.status, 404);
  assert.strictEqual((await res.json()).error, "Not found");
});