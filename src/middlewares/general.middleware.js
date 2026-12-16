const account = require("../services/auth.service");

async function requireAdminAuth(req, res, next) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ error: "Non authentifié" });
    }

    const profile = await account.getProfile(req.user.id);

    if (profile.role !== "admin") {
      return res.status(403).json({ error: "Accès refusé : administrateur requis" });
    }

    next();
  } catch (error) {
    if (error.status === 404) {
      return res.status(401).json({ error: "Compte introuvable" });
    }
    res.status(500).json({ error: "Erreur serveur" });
  }
}

module.exports = { requireAdminAuth };