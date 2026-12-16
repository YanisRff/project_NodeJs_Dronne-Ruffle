const { Router } = require("express");
const vinylsController = require("../controllers/vinyls.controller");
const { requireAuth } = require("../middlewares/auth.middleware");
const { requireAdminAuth } = require("../middlewares/general.middleware");

const router = Router();

router.get("/display", vinylsController.getVinyls);
router.post("/", requireAuth, vinylsController.create);

router.delete("/delete", requireAuth, requireAdminAuth, vinylsController.deleteVinyl);
router.post("/update", requireAuth, requireAdminAuth, vinylsController.update);
module.exports = router;