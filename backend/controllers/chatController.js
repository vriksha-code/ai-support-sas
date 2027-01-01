const mongoose = require("mongoose");

const Chatbot = require("../models/Chatbot");
const {
    getQuickReply
} = require("../services/quickReplyService");

const Company = require("../models/Company");
const {
    escalateConversation
} = require("../services/escalationService");

const {
    generateRAGAnswer
} = require("../services/ragService");


    const Conversation = require("../models/Conversation");

const {

    getConversationHistory,

    saveMessage

} = require("../services/conversationService");


const {
    rewriteQuestion
} = require("../services/memoryService");


const chat = async (req, res) => {

    try {

        const { chatbotId, question } = req.body;
        if (typeof question !== "string" || !question.trim()) {

    return res.status(400).json({
        message: "Question is required"
    });

}

if (question.length > 2000) {

    return res.status(400).json({
        message: "Question cannot exceed 2000 characters"
    });

}

        // Validate input
        if (
            !chatbotId ||
            typeof question !== "string" ||
            !question.trim()
        ) {
            return res.status(400).json({
                message: "Chatbot ID and question are required"
            });
        }

        // Validate MongoDB ID
        if (!mongoose.isValidObjectId(chatbotId)) {

            return res.status(400).json({
                message: "Invalid chatbot ID"
            });
        }

        // Limit question length
        if (question.length > 1000) {

            return res.status(400).json({
                message: "Question is too long"
            });
        }

        // Find chatbot
        const chatbot = await Chatbot.findById(
            chatbotId
        );

        if (!chatbot) {

            return res.status(404).json({
                message: "Chatbot not found"
            });
        }

        // Verify company ownership
        const company = await Company.findOne({
            _id: chatbot.company,
            owner: req.user.id
        });

        if (!company) {

            return res.status(404).json({
                message: "Chatbot not found"
            });
        }

        // Check chatbot status
        if (chatbot.status !== "active") {

            return res.status(403).json({
                message: "Chatbot is inactive"
            });
        }

        // Generate RAG answer
       const quickReply = getQuickReply(question.trim());

const result = quickReply

    ? {

        answer: quickReply.answer,

        status: "answered",

        hasRelevantKnowledge: false,

        bestScore: null,

        sources: []

    }

    : await generateRAGAnswer(

        chatbot,

        question.trim()

    );

        return res.status(200).json({

            message: "Chat processed successfully",

            chatbotId: chatbot._id,

            chatbotName: chatbot.name,

            question: question.trim(),

            answer: result.answer,

            status: result.status,

            hasRelevantKnowledge:
                result.hasRelevantKnowledge,

            bestScore: result.bestScore,

            sources: result.sources
        });

    } catch (error) {

        console.log("Chat error:", error);

        return res.status(500).json({
            message: "Unable to generate an answer. Please try again later."
        });
    }
};

const conversationChat = async (req, res) => {

    try {

        const {
            conversationId,
            question
        } = req.body;


        // 1. Validate request

        if (
            !conversationId ||
            typeof question !== "string" ||
            !question.trim()
        ) {

            return res.status(400).json({
                message: "Conversation ID and question are required"
            });
        }


        if (!mongoose.isValidObjectId(conversationId)) {

            return res.status(400).json({
                message: "Invalid conversation ID"
            });
        }


        if (question.length > 1000) {

            return res.status(400).json({
                message: "Question is too long"
            });
        }


        // 2. Find conversation

        const conversation = await Conversation.findById(
            conversationId
        );

        if (!conversation) {

            return res.status(404).json({
                message: "Conversation not found"
            });
        }


        // 3. Find associated chatbot

        const chatbot = await Chatbot.findById(
            conversation.chatbot
        );

        if (!chatbot) {

            return res.status(404).json({
                message: "Chatbot not found"
            });
        }


        // 4. Verify company ownership

        const company = await Company.findOne({

            _id: chatbot.company,

            owner: req.user.id

        });

        if (!company) {

            return res.status(404).json({
                message: "Conversation not found"
            });
        }


        // 5. Check conversation status

       
if (conversation.status === "closed") {

    return res.status(400).json({
        message: "Conversation is closed"
    });

}


// Human support mode

if (
    conversation.status === "assigned" ||
    conversation.status === "waiting_for_agent"
) {

    const userMessage = await saveMessage(

        conversation._id,

        "user",

        question.trim()

    );


    return res.status(201).json({

        message: "Customer message saved successfully",

        conversationId: conversation._id,

        status: conversation.status,

        mode: "human_support",

        assignedAgent: conversation.assignedAgent,

        data: userMessage

    });

}


        // 6. Check chatbot status

        if (chatbot.status !== "active") {

            return res.status(403).json({
                message: "Chatbot is inactive"
            });
        }


        const originalQuestion = question.trim();


        // 7. Retrieve previous messages

        const history = await getConversationHistory(
            conversationId
        );


        // 8. Save customer question

        const userMessage = await saveMessage(

            conversationId,

            "user",

            originalQuestion

        );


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

    rewrittenQuestion = await rewriteQuestion(

        originalQuestion,

        history

    );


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
            "I am transferring your conversation to a human support agent. Please wait for their response.";

    } else if (
        escalation.status === "waiting_for_agent"
    ) {

        result.answer =
            "Our support agents are currently unavailable. Your conversation has been added to the waiting queue.";

    }

}


        // 11. Save AI response

        const assistantMessage = await saveMessage(

            conversationId,

            "assistant",

            result.answer,

            result.status,

            result.sources

        );


        // 12. Set conversation title

        if (conversation.title === "New Conversation") {

            await Conversation.findOneAndUpdate(
                {
                    _id: conversationId,
                    title: "New Conversation"
                },
                {
                    title: originalQuestion.slice(0, 60)
                }
            );
        }


        // 13. Return final response

        return res.status(200).json({

            message: "Conversation processed successfully",

            conversationId: conversation._id,

            chatbotId: chatbot._id,

            question: originalQuestion,

            rewrittenQuestion,

            historyUsed: history.length,

            answer: result.answer,

            status: result.status,

            bestScore: result.bestScore,

            sources: result.sources,

            userMessageId: userMessage._id,

            assistantMessageId: assistantMessage._id

        });

    } catch (error) {

        console.log("Conversation chat error:", error);

        return res.status(500).json({

            message: "Unable to process conversation"

        });
    }
};
module.exports = {
    chat, conversationChat
};