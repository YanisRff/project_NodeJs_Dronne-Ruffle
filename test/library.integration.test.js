const test = require("node:test");
const assert = require("node:assert");
const { connect, close } = require("../src/config/db");
const { createApp } = require("../src/app");
const { Account, RefVinylle, SellSpace } = require("../src/models");

process.env.JWT_SECRET ||= "secret-de-test";

const utilisateur = { f_name: "Lib", l_name: "User", email: "library@test.fr", password: "motdepasse" };

let server, base, cookie;

test.before(async () => {
  await connect();
  server = createApp().listen(0);
  base = `http://localhost:${server.address().port}/api/accounts`;
});

test.after(async () => {
  await Account.deleteMany({ email: utilisateur.email });
  await RefVinylle.deleteMany({ artiste: "ArtisteTest" });
  await SellSpace.deleteMany({ etat: "etat-test" });
  await new Promise((r) => server.close(r));
  await close();
});

const post = (route, body) =>
  fetch(base + route, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  });
const get = (route) => fetch(base + route, { headers: cookie ? { cookie } : {} });
const lireCookie = (res) => res.headers.get("set-cookie").split(";")[0];

test("setup : inscription et connexion du compte de test", async () => {
  const res = await post("/register", utilisateur);
  assert.strictEqual(res.status, 201);
  cookie = lireCookie(res);
});

test("GET /library sans cookie : 401", async () => {
  const cookieSauve = cookie;
  cookie = null;
  assert.strictEqual((await get("/library")).status, 401);
  cookie = cookieSauve;
});

test("GET /library renvoie la bibliothèque vide du compte", async () => {
  const res = await get("/library");
  assert.strictEqual(res.status, 200);
  const { library } = await res.json();
  assert.deepStrictEqual(library.library, []);
});

test("POST /library/add crée le vinyle et l'ajoute à la bibliothèque", async () => {
  const res = await post("/library/add", { artiste: "ArtisteTest", album: "AlbumTest", genre: "Rock" });
  assert.strictEqual(res.status, 200);

  const { library } = await (await get("/library")).json();
  assert.strictEqual(library.library.length, 1);

  const vinyl = await RefVinylle.findOne({ artiste: "ArtisteTest" });
  assert.ok(vinyl, "le vinyle a été créé en base");
  assert.deepStrictEqual(library.library, [String(vinyl._id)]);
});

test("POST /library/add avec le même vinyle ne crée pas de doublon", async () => {
  const avant = await RefVinylle.countDocuments({ artiste: "ArtisteTest" });
  const res = await post("/library/add", { artiste: "ArtisteTest", album: "AlbumTest", genre: "Rock" });
  assert.strictEqual(res.status, 200);

  assert.strictEqual(await RefVinylle.countDocuments({ artiste: "ArtisteTest" }), avant);
  const { library } = await (await get("/library")).json();
  assert.strictEqual(library.library.length, 1);
});

test("POST /library/add avec un vinyl_id inexistant : 400", async () => {
  const res = await post("/library/add", { vinyl_id: "aaaaaaaaaaaaaaaaaaaaaaaa" });
  assert.strictEqual(res.status, 400);
});

test("POST /library/remove retire le vinyle de la bibliothèque", async () => {
  const vinyl = await RefVinylle.findOne({ artiste: "ArtisteTest" });
  const res = await post("/library/remove", { vinyl_id: String(vinyl._id) });
  assert.strictEqual(res.status, 200);

  const { library } = await (await get("/library")).json();
  assert.deepStrictEqual(library.library, []);
});

test("POST /library/sell met le vinyle en vente", async () => {
  const vinyl = await RefVinylle.findOne({ artiste: "ArtisteTest" });
  await post("/library/add", { vinyl_id: String(vinyl._id) });

  const res = await post("/library/sell", { vinyl_id: String(vinyl._id), price: 42, etat: "tres-bon" });
  assert.strictEqual(res.status, 200);

  const annonce = await SellSpace.findOne({ vinylle: String(vinyl._id) });
  assert.ok(annonce, "l'annonce a été créée");
  assert.strictEqual(annonce.prix, 42);
  assert.strictEqual(String(annonce.vinylle), String(vinyl._id));
});

test("POST /library/sell sans vinyle existant : 400", async () => {
  const res = await post("/library/sell", { vinyl_id: "aaaaaaaaaaaaaaaaaaaaaaaa", price: 10 });
  assert.strictEqual(res.status, 400);
});