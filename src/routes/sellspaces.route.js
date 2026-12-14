const { Router } = require("express");
const sellSpacesController = require("../controllers/sellspaces.controller");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = Router();

router.get("/", sellSpacesController.getSellSpaces);

router.post("/", requireAuth, sellSpacesController.create);
router.post("/update", requireAuth, sellSpacesController.update);

router.delete("/", requireAuth, sellSpacesController.remove);

module.exports = router;