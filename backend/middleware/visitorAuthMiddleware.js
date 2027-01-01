
const jwt = require("jsonwebtoken");

const Conversation = require("../models/Conversation");
const Chatbot = require("../models/Chatbot");
const Company = require("../models/Company");


const visitorAuthMiddleware = async (req, res, next) => {

    try {

        const authHeader = req.headers.authorization;

        if (
            !authHeader ||
            !authHeader.startsWith("Bearer ")
        ) {

            return res.status(401).json({
                message: "Visitor token required"
            });

        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(

            token,

            process.env.VISITOR_JWT_SECRET,

            {
                algorithms: ["HS256"]
            }

        );

        if (decoded.role !== "visitor") {

            return res.status(403).json({
                message: "Visitor access required"
            });

        }

        const conversation = await Conversation.findOne({

            _id: decoded.conversationId,

            visitorId: decoded.visitorId,

            chatbot: decoded.chatbotId

        });

        if (!conversation) {

            return res.status(401).json({
                message: "Invalid visitor session"
            });

        }

        const chatbot = await Chatbot.findOne({
            _id: conversation.chatbot,
            status: "active",
            isPublic: true
        });

        if (!chatbot) {

            return res.status(403).json({
                message: "Chatbot unavailable"
            });

        }

        const companyExists = await Company.exists({
            _id: chatbot.company
        });

        if (!companyExists) {

            return res.status(403).json({
                message: "Company unavailable"
            });

        }

        req.visitor = decoded;

        req.conversation = conversation;

        req.chatbot = chatbot;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired visitor token"
        });

    }

};


module.exports = visitorAuthMiddleware;
