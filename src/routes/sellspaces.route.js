const { Router } = require("express");
const sellSpacesController = require("../controllers/sellspaces.controller");

const router = Router();

router.get("/", sellSpacesController.getSellSpaces);

router.post("/", sellSpacesController.create);
router.post("/update", sellSpacesController.update);

router.delete("/", sellSpacesController.remove);

module.exports = router;