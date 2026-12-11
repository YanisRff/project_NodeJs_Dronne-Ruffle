const test = require("node:test");
const assert = require("node:assert");
const { connect, close } = require("../src/config/db");
const { Account, RefVinylle } = require("../src/models");

test.before(async () => {
  await connect();
});

test.after(async () => {
  await close();
});

test("il y a au moins 3 comptes seedés", async () => {
  const comptes = await Account.find();
  assert.ok(comptes.length >= 3);
});

test("le vinyle Nirvana est Nevermind", async () => {
  const vinyle = await RefVinylle.findOne({ artiste: "Nirvana" });
  assert.strictEqual(vinyle.album, "Nevermind");
});

test("h_pwd n'est pas sélectionné", async () => {
  const yanis = await Account.findOne({ email: "yanis@test.fr" });
  assert.strictEqual(yanis.h_pwd, undefined);
});