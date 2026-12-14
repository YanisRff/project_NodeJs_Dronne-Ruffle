const account = require("../services/auth.service");
async function requireAdminAuth(req, res, next) {
  try {
    const identification = await account.getProfile(req.user.id);
    if(!(identification.user.email === "admin@node.fr")){
      throw new Error("Non autorisé");
    }
    next();
  } catch (error) {
    res.status(401).json({ error: error });
  }
}

module.exports = { requireAdminAuth };