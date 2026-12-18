const { Router } = require("express");
const mongoose = require("mongoose");
const { requireAuth } = require("../middlewares/auth.middleware");
const { Conversation } = require("../models");

const router = Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const { with: otherId, limit = 50 } = req.query;
    if (!otherId || !mongoose.isValidObjectId(otherId)) {
      return res.status(400).json({ error: "Paramètre 'with' requis (ObjectId valide)" });
    }
    const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 200);
    const msgs = await Conversation.find({
      $or: [
        { sender: req.user.id, receiver: otherId },
        { sender: otherId, receiver: req.user.id }
      ]
    }).sort({ date_time: -1 }).limit(safeLimit);
    res.json({ messages: msgs.reverse() });
  } catch (err) { next(err); }
});

module.exports = router;
