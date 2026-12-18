const authService = require("../services/auth.service");

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
};

const sendToken = (res, status, token) =>
  res.cookie("token", token, { ...cookieOptions, maxAge: 3600_000 }).sendStatus(status);

async function register(req, res) {
  sendToken(res, 201, await authService.register(req.body));
}

async function login(req, res) {
  sendToken(res, 204, await authService.login(req.body));
}

function logout(req, res) {
  res.clearCookie("token", cookieOptions).sendStatus(204);
}

async function elevate(req, res) {
  await authService.elevate(req.body.email);
  res.sendStatus(204);
}

async function me(req, res) {
  res.json({ user: await authService.getProfile(req.user.id) });
}

async function getAccountById(req, res){
  res.json({ user: await authService.getProfile(req.params.id)})
}

module.exports = { register, login, logout, elevate, me, getAccountById};