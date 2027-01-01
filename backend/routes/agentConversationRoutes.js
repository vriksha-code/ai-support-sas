
const express = require("express");

const router = express.Router();

const agentAuthMiddleware = require(
    "../middleware/agentAuthMiddleware"
);

const {

    getAgentDashboard,

    getAssignedConversations,

    getConversationMessages,

    sendAgentMessage,

    resolveConversation

} = require(
    "../controllers/agentConversationController"
);


router.get(
    "/dashboard",
    agentAuthMiddleware,
    getAgentDashboard
);


router.get(
    "/",
    agentAuthMiddleware,
    getAssignedConversations
);


router.get(
    "/:id/messages",
    agentAuthMiddleware,
    getConversationMessages
);


router.post(
    "/:id/messages",
    agentAuthMiddleware,
    sendAgentMessage
);


router.patch(
    "/:id/resolve",
    agentAuthMiddleware,
    resolveConversation
);


module.exports = router;
