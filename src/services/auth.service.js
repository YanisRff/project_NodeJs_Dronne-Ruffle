const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const accounts = require("../repository/account.repository");
const fail = (status, message) => Object.assign(new Error(message), { status });
const isText = (v) => typeof v === "string" && v.trim() !== "";
const signToken = (id) => jwt.sign({ sub: String(id) }, process.env.JWT_SECRET, { expiresIn: "1h" });

async function register({ f_name, l_name, email, password } = {}) {
  if (![f_name, l_name, email, password].every(isText)) throw fail(400, "Champs manquants ou invalides");
  if (password.length < 8 || Buffer.byteLength(password) > 72) throw fail(400, "Mot de passe : 8 à 72 caractères");

  try {
    const h_pwd = await bcrypt.hash(password, 12);
    const role = "user";
    const user = await accounts.create({ f_name, l_name, email, h_pwd, role });
    return signToken(user.id);
  } catch (err) {
    if (err.code === 11000) throw fail(409, "Email déjà utilisé");
    if (err.name === "ValidationError") throw fail(400, "Données invalides");
    throw err;
  }
}

async function login({ email, password } = {}) {
  if (!isText(email) || !isText(password)) throw fail(400, "Email et mot de passe requis");

  const user = await accounts.findByEmail(email.trim().toLowerCase());
  const valid = user && (await bcrypt.compare(password, user.h_pwd));
  if (!valid) throw fail(401, "Identifiants invalides");
  return signToken(user.id);
}

async function elevate(email) {
    const user = await accounts.findByEmail(email);
    if (!user) throw fail(404, "Compte introuvable");
    await accounts.elevateToAdmin(user._id);
    return signToken(user.id);
}

async function getProfile(id) {
  const user = await accounts.findById(id);
  if (!user) throw fail(404, "Compte introuvable");
  return user;
}

module.exports = { register, login, getProfile, elevate };