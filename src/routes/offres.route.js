const { Router } = require("express");
const offresController = require("../controllers/offres.controller");
const { requireAuth } = require("../middlewares/auth.middleware");
const {checkOwnershipProposition} = require("../middlewares/owner.middleware");

const router = Router();

router.post("/accept",requireAuth, checkOwnershipProposition, offresController.accept);
router.post("/refuse", requireAuth, checkOwnershipProposition, offresController.refuse);
router.post("/info", offresController.info);

module.exports = router;