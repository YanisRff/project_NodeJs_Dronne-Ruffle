const { Router } = require("express");
const ctrl = require("../controllers/sellspaces.controller");

const router = Router();

router.get("/", ctrl.getAll);
router.get("/:id", ctrl.getOne);
router.post("/", ctrl.create);

module.exports = router;