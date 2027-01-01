const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createConversation,
    getConversations,
    getMessages,
    closeConversation
} = require("../controllers/conversationController");

router.post("/", authMiddleware, createConversation);

router.get(
    "/chatbot/:chatbotId",
    authMiddleware,
    getConversations
);

router.get(
    "/:id/messages",
    authMiddleware,
    getMessages
);

router.patch(
    "/:id/close",
    authMiddleware,
    closeConversation
);

module.exports = router;