
const express = require("express");
const { rateLimit } = require("express-rate-limit");

const router = express.Router();
const {
    chatLimiter
} = require("../middleware/rateLimitMiddleware");

const visitorAuthMiddleware = require(
    "../middleware/visitorAuthMiddleware"
);

const {

    createVisitorSession,

    sendVisitorMessage,

    getVisitorMessages,

    requestHumanAgent

} = require("../controllers/visitorController");


const sessionLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 20,

    standardHeaders: true,

    legacyHeaders: false

});


const messageLimiter = rateLimit({

    windowMs: 60 * 1000,

    limit: 15,

    standardHeaders: true,

    legacyHeaders: false

});


router.post(
    "/session",
    sessionLimiter,
    createVisitorSession
);


router.post(
    "/messages",
    messageLimiter,
    visitorAuthMiddleware,
    sendVisitorMessage
);


router.get(
    "/messages",
    visitorAuthMiddleware,
    getVisitorMessages
);


router.post(
    "/escalate",
    messageLimiter,
    visitorAuthMiddleware,
    requestHumanAgent
);


module.exports = router;
