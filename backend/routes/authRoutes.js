const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const { register, login } = require("../controllers/authController");
const {
    ownerSettings
} = require("../controllers/settingsController");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get(
    "/profile",
    authMiddleware,
    ownerSettings.getProfile
);


module.exports = router;