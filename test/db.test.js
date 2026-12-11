const { connect, close } = require("../src/config/db");
const { Account, RefVinylle } = require("../src/models");
const assert = require("assert");

(async () => {
  await connect();

  const comptes = await Account.find();
  assert.ok(comptes.length >= 3, "Il doit y avoir au moins 3 comptes seedés");

  const vinyle = await RefVinylle.findOne({ artiste: "Nirvana" });
  assert.strictEqual(vinyle.album, "Nevermind");

  const yanis = await Account.findOne({ email: "yanis@test.fr" });
  assert.strictEqual(yanis.h_pwd, undefined, "h_pwd ne doit pas être sélectionné");

  await close();
  console.log("✅ Tous les tests passent");
  process.exit(0);
})().catch((err) => {
  console.error("❌ Test échoué :", err.message);
  process.exit(1);
});
