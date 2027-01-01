
const express = require("express");
const cors = require("cors");

const publicConfigCors = cors({
    origin: "*",
    methods: ["GET", "OPTIONS"]
});

const router = express.Router();

const authMiddleware = require(
    "../middleware/authMiddleware"
);

const {
    updateWidgetConfig,
    publishChatbot,
    getPublicConfig,
    getEmbedCode
} = require("../controllers/widgetController");


router.put(
    "/:id/config",
    authMiddleware,
    updateWidgetConfig
);

router.patch(
    "/:id/publish",
    authMiddleware,
    publishChatbot
);

router.get(
    "/:id/embed",
    authMiddleware,
    getEmbedCode
);

router.get(
    "/:id/public-config",
    getPublicConfig
);


module.exports = router;
