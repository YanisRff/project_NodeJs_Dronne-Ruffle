const service = require("../services/auth.service");

  export async function register(req, res, next) {
    try {
      const tokens = await authService.register(req.body);
      res.status(201).json(tokens);
    } catch (err) {
      next(err);
    }
  }

  export async function login(req, res) {
  const { email, password } = req.body;
  const token = await authService.login(email, password);
  if (!token) return res.status(401).json({ message: 'Identifiants invalides' });

  res.cookie('token', token, { httpOnly: true, secure: true, sameSite: 'strict' });
  res.sendStatus(204);
}

export async function logout(req, res, next) {
  try {
    const result = await authService.logout(req.body.refreshToken);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const tokens = await authService.refresh(req.body.refreshToken);
    res.json(tokens);
  } catch (err) {
    next(err);
  }
}

export async function me(req, res) {
  res.json({ user: req.user });
}

module.exports = { register, login, logout, refresh, me };