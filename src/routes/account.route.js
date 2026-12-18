const { Router } = require("express");
const authController = require("../controllers/auth.controller");
const libraryController = require("../controllers/library.controller");
const { requireAuth } = require("../middlewares/auth.middleware");
const {requireAdminAuth} = require("../middlewares/general.middleware");

const router = Router();

router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/logout", authController.logout);
router.post("/elevate", requireAuth, requireAdminAuth, authController.elevate);
router.get("/me", requireAuth, authController.me);

router.get("/library", requireAuth, libraryController.getLibrary);
router.post("/library/add" , requireAuth, libraryController.addToLibrary);
router.post("/library/remove", requireAuth, libraryController.removeFromLibrary);
router.post("/library/sell", requireAuth, libraryController.sellFromLibrary);

router.get("/:id", requireAuth, authController.getAccountById);
module.exports = router;