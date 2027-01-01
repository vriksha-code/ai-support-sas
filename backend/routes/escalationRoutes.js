const express = require("express");

const router = express.Router();

const authMiddleware = require(
    "../middleware/authMiddleware"
);

const {
    escalate
} = require("../controllers/escalationController");


router.post(
    "/",
    authMiddleware,
    escalate
);


module.exports = router;