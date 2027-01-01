const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const { randomUUID } = require("crypto");

const Chatbot = require("../models/Chatbot");
const Company = require("../models/Company");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const {
    getQuickReply
} = require("../services/quickReplyService");

const {
    getConversationHistory,
    saveMessage
} = require("../services/conversationService");

const {
    rewriteQuestion
} = require("../services/memoryService");

const {
    generateRAGAnswer
} = require("../services/ragService");

const {
    escalateConversation
} = require("../services/escalationService");


const createVisitorSession = async (req, res) => {

    try {

        const { chatbotId } = req.body;

        if (!mongoose.isValidObjectId(chatbotId)) {

            return res.status(400).json({
                message: "Invalid chatbot ID"
            });

        }

        const chatbot = await Chatbot.findOne({
            _id: chatbotId,
            status: "active",
            isPublic: true
        });

        if (!chatbot) {

            return res.status(404).json({
                message: "Chatbot unavailable"
            });

        }

        const companyExists = await Company.exists({
            _id: chatbot.company
        });

        if (!companyExists) {

            return res.status(404).json({
                message: "Company unavailable"
            });

        }

        const visitorId = randomUUID();

        const conversation = await Conversation.create({

            chatbot: chatbot._id,

            visitorId,

            title: "New Conversation",

            status: "active"

        });

        const token = jwt.sign(

            {
                visitorId,

                conversationId: conversation._id,

                chatbotId: chatbot._id,

                role: "visitor"
            },

            process.env.VISITOR_JWT_SECRET,

            {
                expiresIn: "7d",
                algorithm: "HS256"
            }

        );

        return res.status(201).json({

            message: "Visitor session created",

            token,

            conversationId: conversation._id,

            chatbot: {
                id: chatbot._id,
                name: chatbot.name
            }

        });

    } catch (error) {

        console.log("Visitor session error:", error);

        return res.status(500).json({
            message: "Unable to create visitor session"
        });

    }

};


const sendVisitorMessage = async (req, res) => {

    try {

        const { question } = req.body;

        if (
            typeof question !== "string" ||
            !question.trim() ||
            question.trim().length > 1000
        ) {

            return res.status(400).json({
                message: "Valid question required (maximum 1000 characters)"
            });

        }

        const conversation = req.conversation;

        const chatbot = req.chatbot;

        if (conversation.status === "closed") {

            return res.status(409).json({
                message: "Conversation is closed"
            });

        }

        const originalQuestion = question.trim();

        // Human support mode

        if (
            conversation.status === "assigned" ||
            conversation.status === "waiting_for_agent"
        ) {

            const userMessage = await saveMessage(

                conversation._id,

                "user",

                originalQuestion

            );

            return res.status(201).json({

                message: "Customer message saved",

                mode: "human_support",

                status: conversation.status,

                data: userMessage

            });

        }

        // AI support mode

        const history = await getConversationHistory(
            conversation._id
        );

        const userMessage = await saveMessage(

            conversation._id,

            "user",

            originalQuestion

        );

        // Check greetings and acknowledgements

const quickReply = getQuickReply(originalQuestion);

let rewrittenQuestion = originalQuestion;

let result;


if (quickReply) {

    result = {

        answer: quickReply.answer,

        status: "answered",

        intent: quickReply.intent,

        hasRelevantKnowledge: false,

        bestScore: null,

        sources: []

    };

} else {

    // Rewrite contextual questions only

    rewrittenQuestion = await rewriteQuestion(

        originalQuestion,

        history

    );


    // Execute conversational hybrid RAG

    result = await generateRAGAnswer(

        chatbot,

        originalQuestion,

        {
            rewrittenQuestion
        }

    );

}

        let escalation = null;

if (
    !quickReply &&
    result.status === "insufficient_knowledge"
) {

            escalation = await escalateConversation(

                conversation._id,

                "insufficient_knowledge"

            );

            if (escalation.assigned) {

                result.answer =
                    "I am connecting you with a human support agent.";

            } else if (
                escalation.status === "waiting_for_agent"
            ) {

                result.answer =
                    "Our agents are currently unavailable. Please wait for human support.";

            }

        }

        const assistantMessage = await saveMessage(

            conversation._id,

            "assistant",

            result.answer,

            result.status,

            result.sources

        );

        await Conversation.updateOne(

            {
                _id: conversation._id,
                title: "New Conversation"
            },

            {
                $set: {
                    title: originalQuestion.slice(0, 60)
                }
            }

        );

        return res.status(200).json({

            message: "Customer message processed",

            mode: "ai_support",

            answer: result.answer,

            status: result.status,

            conversationStatus:
                escalation?.status || "active",

            userMessageId: userMessage._id,

            assistantMessageId: assistantMessage._id

        });

    } catch (error) {

        console.log("Visitor message error:", error);

        return res.status(500).json({
            message: "Unable to process message"
        });

    }

};


const getVisitorMessages = async (req, res) => {

    try {

        const messages = await Message.find({

            conversation: req.conversation._id

        })
        .select("role content senderAgent createdAt")
        .populate("senderAgent", "name")
        .sort({
            createdAt: 1,
            _id: 1
        });

        return res.status(200).json({

            conversationId: req.conversation._id,

            status: req.conversation.status,

            totalMessages: messages.length,

            messages

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Unable to fetch messages"
        });

    }

};


const requestHumanAgent = async (req, res) => {

    try {

        const result = await escalateConversation(

            req.conversation._id,

            "customer_request"

        );

        if (!result.escalated) {

            return res.status(409).json({
                message: "Conversation cannot be escalated"
            });

        }

        return res.status(200).json({

            message: result.assigned
                ? "Human agent assigned"
                : "Waiting for human support",

            assigned: result.assigned,

            status: result.status

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Unable to request human agent"
        });

    }

};

module.exports = {
    createVisitorSession,
    sendVisitorMessage,
    getVisitorMessages,
    requestHumanAgent
};