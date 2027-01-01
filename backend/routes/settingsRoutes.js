const express = require("express");

const router = express.Router();

const authMiddleware = require(
    "../middleware/authMiddleware"
);

const {
    ownerSettings
} = require("../controllers/settingsController");


router.get(
    "/profile",
    authMiddleware,
    ownerSettings.getProfile
);

router.patch(
    "/profile",
    authMiddleware,
    ownerSettings.updateProfile
);

router.patch(
    "/password",
    authMiddleware,
    ownerSettings.changePassword
);

router.patch(
    "/preferences",
    authMiddleware,
    ownerSettings.updatePreferences
);

module.exports = router;