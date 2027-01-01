
const { getIO } = require("../socket/socketServer");

const Conversation = require("../models/Conversation");
const Agent = require("../models/Agent");
const Chatbot = require("../models/Chatbot");
const Company = require("../models/Company");


const notifyConversation = async (
    conversationId,
    event,
    payload
) => {

    try {

        const io = getIO();

        if (!io) return;

        const conversation = await Conversation.findById(
            conversationId
        );

        if (!conversation) return;

        const chatbot = await Chatbot.findById(
            conversation.chatbot
        );

        if (!chatbot) return;

        if (!await Company.exists({
            _id: chatbot.company
        })) return;

        const data = {

            conversationId: String(conversationId),

            ...payload

        };

        // Notify customer

        if (
            chatbot.isPublic &&
            chatbot.status === "active"
        ) {

            io.to(
                `conversation:${conversationId}`
            ).emit(event, data);

        }

        // Notify assigned agent

        if (conversation.assignedAgent) {

            const agent = await Agent.exists({

                _id: conversation.assignedAgent,

                company: chatbot.company,

                isActive: true

            });

            if (agent) {

                io.to(
                    `agent:${conversation.assignedAgent}`
                ).emit(event, data);

            }

        }

    } catch (error) {

        console.log("Socket notification error:", error);

    }

};


const notifyNewMessage = async (message) => {

    await notifyConversation(

        message.conversation,

        "message:new",

        {
            message: {

                _id: message._id,

                role: message.role,

                content: message.content,

                senderAgent: message.senderAgent || null,

                createdAt: message.createdAt

            }
        }

    );

};


const notifyAssignment = async (conversationId) => {

    await notifyConversation(

        conversationId,

        "conversation:assigned",

        {
            status: "assigned"
        }

    );

};


const notifyEscalation = async (conversationId) => {

    await notifyConversation(

        conversationId,

        "conversation:escalated",

        {
            status: "waiting_for_agent"
        }

    );

};


const notifyClosed = async (conversationId) => {

    await notifyConversation(

        conversationId,

        "conversation:closed",

        {
            status: "closed"
        }

    );

};


module.exports = {

    notifyNewMessage,

    notifyAssignment,

    notifyEscalation,

    notifyClosed

};
