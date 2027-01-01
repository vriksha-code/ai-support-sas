const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createAgent,
    getAgents,
    updateAgent,
    deactivateAgent,activateAgent
} = require("../controllers/agentController");


router.post("/", authMiddleware, createAgent);

router.get("/company/:companyId", authMiddleware, getAgents);

router.put("/:id", authMiddleware, updateAgent);

router.patch("/:id/deactivate", authMiddleware, deactivateAgent);
router.patch("/:id/activate", authMiddleware, activateAgent);
module.exports = router;