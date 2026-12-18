const account = require("../services/auth.service");
const mongoose = require('mongoose');
const { Offre, SellSpace } = require('../models');
const checkOwnership = (Model, ownerField = "userId") => {
  return async (req, res, next) => {
    try {
      const { _id } = req.body;

      if (!mongoose.isValidObjectId(_id)) {
        return res.status(400).json({ message: 'ID invalide' });
      }

      const resource = await Model.findById(_id);
      if (!resource) {
        return res.status(404).json({ message: 'Ressource introuvable' });
      }

      const creatorId = resource[ownerField]?.toString();
      const currentUserId = req.user.id;

      const profile = await account.getProfile(req.user.id);
      if (profile.role !== "admin" && creatorId !== currentUserId) {
        return res.status(403).json({ error: "Accès refusé : vous n'êtes ni le créateur, ni un administrateur" });
      }
      
      req.resource = resource;
      
      next();
    } catch (error) {
      next(error);
    }
  };
};

async function checkOwnershipProposition(req, res, next) {
  try {
    const { id } = req.body;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'ID de proposition invalide' });
    }

    const offre = await Offre.findById(id);
    if (!offre) {
      return res.status(403).json({ error: "Accès refusé : vous n'êtes pas le propriétaire de cette offre" });
    }

    const proposition = await SellSpace.findById(offre.proposition);
    if (!proposition) {
      return res.status(403).json({ error: "Accès refusé : cette offre n'a pas de proposition" });
    }

    if (!proposition.vendeur.equals(req.user.id)) {
      return res.status(403).json({ error: "Accès refusé : vous n'êtes pas le vendeur de cette offre" });
    }

    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { checkOwnership, checkOwnershipProposition };