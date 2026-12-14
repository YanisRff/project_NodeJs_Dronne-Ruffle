const jwt = require("jsonwebtoken");

function requireAuth(req, res, next) {
  try {
    const payload = jwt.verify(req.cookies.token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    req.user = { id: payload.sub };
    next();
  } catch {
    res.status(401).json({ error: "Non authentifié" });
  }
}

module.exports = { requireAuth };