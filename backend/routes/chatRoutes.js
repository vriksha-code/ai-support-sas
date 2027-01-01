const express = require("express");

const router = express.Router();

const authMiddleware = require(
    "../middleware/authMiddleware"
);

const {

    chat,

    conversationChat

} = require("../controllers/chatController");


// Existing independent RAG chat

router.post(
    "/",
    authMiddleware,
    chat
);


// New conversational RAG chat

router.post(
    "/conversation",
    authMiddleware,
    conversationChat
);


module.exports = router;