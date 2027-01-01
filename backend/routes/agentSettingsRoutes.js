const express = require("express");

const router = express.Router();

const agentAuthMiddleware = require(
    "../middleware/agentAuthMiddleware"
);

const {
    agentSettings
} = require("../controllers/settingsController");


router.get(
    "/profile",
    agentAuthMiddleware,
    agentSettings.getProfile
);

router.patch(
    "/profile",
    agentAuthMiddleware,
    agentSettings.updateProfile
);

router.patch(
    "/password",
    agentAuthMiddleware,
    agentSettings.changePassword
);

module.exports = router;