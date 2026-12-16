const { Router } = require("express");

const { SellSpace } = require("../models");

const  sellSpacesController= require("../controllers/sellspaces.controller");

const { requireAuth } = require("../middlewares/auth.middleware");
const { checkOwnership } = require("../middlewares/owner.middleware")

const router = Router();

// Routes
router.get("/", sellSpacesController.getSellSpaces);

router.post("/", requireAuth, sellSpacesController.create);
router.post("/update", requireAuth, checkOwnership(SellSpace, "vendeur"), sellSpacesController.update);

router.delete("/", requireAuth, checkOwnership(SellSpace, "vendeur"), sellSpacesController.remove);

module.exports = router;