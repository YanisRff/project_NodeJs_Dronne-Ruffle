const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const { connect, close } = require("../src/config/db");
const { createApp } = require("../src/app");
const { SellSpace, Account, RefVinylle, Offre } = require("../src/models");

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

async function loginAs(account) {
  const res = await fetch(`${base}/api/accounts/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: account.email, password: "motdepasse" }),
  });
  assert.strictEqual(res.status, 204, `Échec du login pour ${account.email}`);
  const cookie = lireCookie(res);
  assert.ok(cookie, "Le cookie d'authentification est manquant");
  return cookie;
}

const jsonHeaders = (extra = {}) => ({ "Content-Type": "application/json", ...extra });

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
        res.on("data", (chunk) => { raw += chunk; });
        res.on("end", () => {
          let json = null;
          try { json = raw ? JSON.parse(raw) : null; } catch { json = null; }
          resolve({ status: res.statusCode, body: json });
        });
      }
    );

    req.on("error", reject);
    req.write(data);
    req.end();
  });
}

// Crée un vinylle + vendeur (avec le vinyle en bibliothèque) + acheteur
// + proposition + offre, et renvoie tout ce qu'il faut pour les tests.
async function createFixtures() {
  const vendeur = await Account.findOne();
  assert.ok(vendeur, "Un compte vendeur doit exister en base pour les tests");

  const vinylle = await RefVinylle.create({
    artiste: "Artiste Test Offre",
    album: "Album Test Offre",
    genre: "Rock",
  });

  // Le vendeur doit posséder le vinyle pour qu'accept puisse le retirer
  await Account.updateOne(
    { _id: vendeur._id },
    { $addToSet: { library: vinylle._id } }
  );

  const acheteur = await Account.create({
    f_name: "Acheteur",
    l_name: "Test",
    email: `acheteur-offre-${Date.now()}@test.local`,
    h_pwd: "x",
    library: [],
  });

  const proposition = await SellSpace.create({
    vendeur: vendeur._id,
    vinylle: vinylle._id,
    etat: "bon",
    prix: 1500,
  });

  const offre = await Offre.create({
    new_prix: 1200,
    proposition: proposition._id,
    buyeur: acheteur._id,
  });

  return { vendeur, acheteur, vinylle, proposition, offre };
}

async function cleanupFixtures({ acheteur, vinylle, proposition, offre }) {
  await Offre.findByIdAndDelete(offre?._id).catch(() => {});
  await SellSpace.findByIdAndDelete(proposition?._id).catch(() => {});
  await Account.findByIdAndDelete(acheteur?._id).catch(() => {});
  await Account.updateMany({}, { $pull: { library: vinylle?._id } }).catch(() => {});
  await RefVinylle.findByIdAndDelete(vinylle?._id).catch(() => {});
}

test("POST /api/offres/info renvoie les détails de l'offre (200)", async () => {
  const fx = await createFixtures();
  try {
    const res = await requestWithBody(`${base}/api/offres/info`, "POST", {
      offre_id: String(fx.offre._id),
    });

    assert.strictEqual(res.status, 200);
    assert.ok(res.body.Offre);
    assert.strictEqual(String(res.body.Offre._id), String(fx.offre._id));
    assert.strictEqual(res.body.Offre.new_prix, 1200);
  } finally {
    await cleanupFixtures(fx);
  }
});

test("POST /api/offres/info renvoie 400 si offre_id est manquant", async () => {
  const res = await requestWithBody(`${base}/api/offres/info`, "POST", {});
  assert.strictEqual(res.status, 400);
  assert.strictEqual(res.body.error, "ID d'offre manquant");
});

test("POST /api/offres/info renvoie 404 si l'offre n'existe pas", async () => {
  const res = await requestWithBody(`${base}/api/offres/info`, "POST", {
    offre_id: "aaaaaaaaaaaaaaaaaaaaaaaa",
  });
  assert.strictEqual(res.status, 404);
  assert.strictEqual(res.body.error, "Offre introuvable");
});

test("POST /api/offres/refuse renvoie 401 sans authentification", async () => {
  const fx = await createFixtures();
  try {
    const res = await requestWithBody(`${base}/api/offres/refuse`, "POST", {
      id: String(fx.offre._id),
      offre_id: String(fx.offre._id),
    });
    assert.strictEqual(res.status, 401);
  } finally {
    await cleanupFixtures(fx);
  }
});

test("POST /api/offres/refuse renvoie 403 si l'utilisateur n'est pas le vendeur", async () => {
  const fx = await createFixtures();
  try {
    // On se connecte avec le compte du vendeur...
    const cookie = await loginAs(fx.vendeur);

    // ...mais on rassigne la proposition à l'acheteur :
    // l'utilisateur connecté n'est donc plus le vendeur.
    await SellSpace.updateOne(
      { _id: fx.proposition._id },
      { $set: { vendeur: fx.acheteur._id } }
    );

    const res = await requestWithBody(
      `${base}/api/offres/refuse`,
      "POST",
      { id: String(fx.offre._id), offre_id: String(fx.offre._id) },
      { cookie }
    );

    assert.strictEqual(res.status, 403);
    assert.match(res.body.error, /vous n'êtes pas le vendeur/);

    // Rien n'a été supprimé
    assert.ok(await Offre.findById(fx.offre._id));
  } finally {
    await cleanupFixtures(fx);
  }
});


test("POST /api/offres/refuse supprime l'offre (200) sans toucher au reste", async () => {
  const fx = await createFixtures();
  try {
    const cookie = await loginAs(fx.vendeur);

    const res = await requestWithBody(
      `${base}/api/offres/refuse`,
      "POST",
      { id: String(fx.offre._id), offre_id: String(fx.offre._id) },
      { cookie }
    );

    assert.strictEqual(res.status, 200);

    const offreGone = await Offre.findById(fx.offre._id);
    assert.strictEqual(offreGone, null);

    // La proposition et le vinyle du vendeur restent intacts
    const proposition = await SellSpace.findById(fx.proposition._id);
    assert.ok(proposition);
    const vendeurDb = await Account.findById(fx.vendeur._id);
    assert.ok(
      vendeurDb.library.some((v) => String(v) === String(fx.vinylle._id)),
      "Le vinyle doit rester dans la bibliothèque du vendeur"
    );
  } finally {
    await cleanupFixtures(fx);
  }
});

test("POST /api/offres/accept transfère le vinyle et supprime offre + proposition", async () => {
  const fx = await createFixtures();
  try {
    const cookie = await loginAs(fx.vendeur);

    const res = await requestWithBody(
      `${base}/api/offres/accept`,
      "POST",
      { id: String(fx.offre._id), offre_id: String(fx.offre._id) },
      { cookie }
    );

    assert.strictEqual(res.status, 200);

    // L'offre et la proposition sont supprimées
    assert.strictEqual(await Offre.findById(fx.offre._id), null);
    assert.strictEqual(await SellSpace.findById(fx.proposition._id), null);

    // Le vinyle est retiré du vendeur...
    const vendeurDb = await Account.findById(fx.vendeur._id);
    assert.ok(
      !vendeurDb.library.some((v) => String(v) === String(fx.vinylle._id)),
      "Le vinyle doit être retiré de la bibliothèque du vendeur"
    );

    // ...et ajouté à l'acheteur
    const acheteurDb = await Account.findById(fx.acheteur._id);
    assert.ok(
      acheteurDb.library.some((v) => String(v) === String(fx.vinylle._id)),
      "Le vinyle doit être ajouté à la bibliothèque de l'acheteur"
    );
  } finally {
    await cleanupFixtures(fx);
  }
});

test("POST /api/offres/accept renvoie 403 si l'utilisateur n'est pas le vendeur de la proposition", async () => {
  const fx = await createFixtures();
  try {
    const cookie = await loginAs(fx.vendeur);
    await SellSpace.updateOne(
      { _id: fx.proposition._id },
      { $set: { vendeur: fx.acheteur._id } }
    );

    const res = await requestWithBody(
      `${base}/api/offres/accept`,
      "POST",
      { id: String(fx.offre._id), offre_id: String(fx.offre._id) },
      { cookie }
    );

    assert.strictEqual(res.status, 403);
    assert.ok(await Offre.findById(fx.offre._id));
    assert.ok(await SellSpace.findById(fx.proposition._id));
  } finally {
    await cleanupFixtures(fx);
  }
});

test("POST /api/offres/refuse renvoie 400 si l'id est mal formé (authentifié)", async () => {
  const fx = await createFixtures();
  try {
    const cookie = await loginAs(fx.vendeur);
    const res = await requestWithBody(
      `${base}/api/offres/refuse`,
      "POST",
      { id: "pas-un-objectid" },
      { cookie }
    );
    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.message, "ID de proposition invalide");
  } finally {
    await cleanupFixtures(fx);
  }
});

