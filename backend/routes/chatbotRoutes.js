const express = require("express");
const router = express.Router();

const {
    createChatbot,
    getChatbots,
    getChatbot,
    updateChatbot,
    deleteChatbot
} = require("../controllers/chatbotController");

const authMiddleware = require("../middleware/authMiddleware");

router.post("/", authMiddleware, createChatbot);

router.get("/company/:companyId", authMiddleware, getChatbots);

router.get("/:id", authMiddleware, getChatbot);

router.put("/:id", authMiddleware, updateChatbot);

router.delete("/:id", authMiddleware, deleteChatbot);

module.exports = router;