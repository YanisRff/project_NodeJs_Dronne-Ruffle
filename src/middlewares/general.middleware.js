const account = require("../services/auth.service");

async function requireAdminAuth(req, res, next) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ error: "Non authentifié" });
    }

    const identification = await account.getProfile(req.user.id);
    if (!identification?.user) {
      return res.status(401).json({ error: "Compte introuvable" });
    }

    if (identification.user.role !== "admin") {
      return res.status(403).json({ error: "Accès refusé : administrateur requis" });
    }

    next();
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur : " + error.message });
  }
}

module.exports = { requireAdminAuth };