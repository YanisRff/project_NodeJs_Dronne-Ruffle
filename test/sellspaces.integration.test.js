const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const { connect, close } = require("../src/config/db");
const { createApp } = require("../src/app");
const { SellSpace, Account, RefVinylle } = require("../src/models");

process.env.JWT_SECRET ||= "secret-de-test";

let server;
let base;

test.before(async () => {
  await connect();
  const app = createApp();
  server = app.listen(0);
  base = `http://localhost:${server.address().port}`;
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await close();
});

const lireCookie = (res) => res.headers.get("set-cookie")?.split(";")[0];

// Connecte un compte et renvoie le header cookie + l'utilisateur
// (si ton seed utilise un autre mot de passe que "motdepasse", adapte-le ici)
async function loginAs(account) {
  const res = await fetch(`${base}/api/accounts/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: account.email,
      password: "motdepasse",
    }),
  });
  assert.strictEqual(res.status, 204, `Échec du login pour ${account.email}`);
  const cookie = lireCookie(res);
  assert.ok(cookie, "Le cookie d'authentification est manquant");
  return { cookie: { cookie } };
}

const jsonHeaders = (extra = {}) => ({
  "Content-Type": "application/json",
  ...extra,
});

function requestWithBody(url, method, payload, extraHeaders = {}) {
  return new Promise((resolve, reject) => {
    const target = new URL(url);
    const data = JSON.stringify(payload ?? {});

    const req = http.request(
      {
        hostname: target.hostname,
        port: target.port,
        path: `${target.pathname}${target.search}`,
        method,
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(data),
          ...extraHeaders,
        },
      },
      (res) => {
        let raw = "";
        res.on("data", (chunk) => {
          raw += chunk;
        });
        res.on("end", () => {
          let json = null;
          try {
            json = raw ? JSON.parse(raw) : null;
          } catch {
            json = null;
          }
          resolve({ status: res.statusCode, body: json });
        });
      }
    );

    req.on("error", reject);
    req.write(data);
    req.end();
  });
}

async function getSeedRefs() {
  const vendeur = await Account.findOne();
  const vinylle = await RefVinylle.findOne();
  assert.ok(vendeur, "Un compte vendeur doit exister en base pour les tests");
  assert.ok(vinylle, "Une référence vinyle doit exister en base pour les tests");
  return { vendeur, vinylle };
}

test("GET /health répond ok", async () => {
  const res = await fetch(`${base}/health`);
  assert.strictEqual(res.status, 200);
  const body = await res.json();
  assert.strictEqual(body.status, "ok");
});

test("GET /api/sellspaces renvoie la liste des annonces", async () => {
  const res = await fetch(`${base}/api/sellspaces`);
  assert.strictEqual(res.status, 200);
  const ventes = await res.json();
  assert.ok(Array.isArray(ventes));
  assert.ok(ventes.length >= 2);
  assert.ok(ventes[0].vendeur);
});

test("GET /api/sellspaces avec un _id existant dans le body renvoie l'annonce", async () => {
  const seed = await SellSpace.findOne();
  assert.ok(seed);

  const res = await requestWithBody(`${base}/api/sellspaces`, "GET", {
    _id: String(seed._id),
  });

  assert.strictEqual(res.status, 200);
  const found = Array.isArray(res.body) ? res.body[0] : res.body;
  assert.ok(found);
  assert.strictEqual(String(found._id), String(seed._id));
});

test("GET /api/sellspaces avec un _id valide mais inexistant renvoie 404", async () => {
  const idInconnu = "aaaaaaaaaaaaaaaaaaaaaaaa";
  const res = await requestWithBody(`${base}/api/sellspaces`, "GET", {
    _id: idInconnu,
  });

  assert.strictEqual(res.status, 404);
});

test("GET /api/sellspaces avec un _id mal formé renvoie 400", async () => {
  const res = await requestWithBody(`${base}/api/sellspaces`, "GET", {
    _id: "1",
  });

  assert.strictEqual(res.status, 400);
});

test("POST /api/sellspaces crée une annonce (201) et la nettoie", async () => {
  const { vendeur, vinylle } = await getSeedRefs();

  const res = await fetch(`${base}/api/sellspaces`, {
    method: "POST",
    headers: jsonHeaders((await loginAs(vendeur)).cookie),
    body: JSON.stringify({
      vinylle: vinylle._id,
      etat: "bon",
      prix: 1500,
    }),
  });

  assert.strictEqual(res.status, 201);
  const created = await res.json();
  assert.ok(created._id);
  assert.strictEqual(created.prix, 1500);
  assert.strictEqual(String(created.vendeur), String(vendeur._id));

  await SellSpace.findByIdAndDelete(created._id);
});

test("Une route inconnue renvoie 404 JSON", async () => {
  const res = await fetch(`${base}/inexistant`);
  assert.strictEqual(res.status, 404);
  const body = await res.json();
  assert.strictEqual(body.error, "Not found");
});

test("DELETE /api/sellspaces supprime une annonce existante", async () => {
  const { vendeur, vinylle } = await getSeedRefs();
  const tempSellSpace = await SellSpace.create({
    vendeur: vendeur._id,
    vinylle: vinylle._id,
    etat: "bon",
    prix: 1000,
  });

  const res = await requestWithBody(
    `${base}/api/sellspaces`,
    "DELETE",
    { _id: String(tempSellSpace._id) },
    (await loginAs(vendeur)).cookie
  );

  assert.strictEqual(res.status, 200);
  const body = res.body;
  assert.strictEqual(body.message, "SellSpace successfully deleted");

  const checkDeleted = await SellSpace.findById(tempSellSpace._id);
  assert.strictEqual(checkDeleted, null);
});

test("POST /api/sellspaces/update met à jour une annonce existante", async () => {
  const { vendeur, vinylle } = await getSeedRefs();
  const tempSellSpace = await SellSpace.create({
    vendeur: vendeur._id,
    vinylle: vinylle._id,
    etat: "bon",
    prix: 1500,
  });

  const nouveauPrix = 2000;
  const res = await fetch(`${base}/api/sellspaces/update`, {
    method: "POST",
    headers: jsonHeaders((await loginAs(vendeur)).cookie),
    body: JSON.stringify({
      _id: String(tempSellSpace._id),
      prix: nouveauPrix,
    }),
  });

  assert.strictEqual(res.status, 200);
  const body = await res.json();
  assert.strictEqual(body.message, "SellSpace successfully modified");
  assert.ok(body.data);

  const inDb = await SellSpace.findById(tempSellSpace._id);
  assert.strictEqual(inDb.prix, nouveauPrix);

  await SellSpace.findByIdAndDelete(tempSellSpace._id);
});