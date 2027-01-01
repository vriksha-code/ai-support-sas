const express = require("express");

const router = express.Router();

const agentAuthMiddleware = require(
    "../middleware/agentAuthMiddleware"
);

const {

    loginAgent,

    getAgentProfile,

    updateAvailability

} = require("../controllers/agentAuthController");


router.post(
    "/login",
    loginAgent
);


router.get(
    "/profile",
    agentAuthMiddleware,
    getAgentProfile
);


router.patch(
    "/availability",
    agentAuthMiddleware,
    updateAvailability
);


module.exports = router;