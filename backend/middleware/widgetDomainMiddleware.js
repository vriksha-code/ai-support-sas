const mongoose = require("mongoose");
const Chatbot = require("../models/Chatbot");
const Company = require("../models/Company");

const widgetDomainMiddleware = async (req, res, next) => {

    try {

        const { chatbotId } = req.query;

        if (!mongoose.isValidObjectId(chatbotId)) {
            return res.sendStatus(400);
        }

        const chatbot = await Chatbot.findOne({
            _id: chatbotId,
            isPublic: true,
            status: "active"
        });

        if (
            !chatbot ||
            !await Company.exists({ _id: chatbot.company })
        ) {
            return res.sendStatus(404);
        }

        const origins = chatbot.allowedDomains;

        res.setHeader(
            "Content-Security-Policy",
            `frame-ancestors ${origins.length
                ? origins.join(" ")
                : "'none'"}`
        );

        res.setHeader("Cache-Control", "no-store");

        next();

    } catch (error) {

        console.log(error);
        return res.sendStatus(500);

    }

};

module.exports = widgetDomainMiddleware;