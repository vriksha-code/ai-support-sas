
const mongoose = require("mongoose");
const { randomUUID } = require("crypto");

const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const Chatbot = require("../models/Chatbot");
const Company = require("../models/Company");
const {
    findOwnedChatbot,
    findOwnedConversation
} = require("../services/ownershipService");

const {
    releaseAgent,
    processWaitingQueue
} = require("../services/assignmentService");

const {
    notifyClosed
} = require("../utils/socketEvents");


// Verify chatbot ownership

const verifyOwnership = async (chatbotId, userId) => {

    return !!(await findOwnedChatbot(
        chatbotId,
        userId
    ));

};

// Find owned conversation



// 1. Create Conversation

const createConversation = async (req, res) => {

    try {

        const { chatbotId } = req.body;

        if (!mongoose.isValidObjectId(chatbotId)) {

            return res.status(400).json({
                message: "Invalid chatbot ID"
            });

        }

        const isOwner = await verifyOwnership(
            chatbotId,
            req.user.id
        );

        if (!isOwner) {

            return res.status(404).json({
                message: "Chatbot not found"
            });

        }

        const chatbot = await Chatbot.findById(chatbotId);

        if (!chatbot || chatbot.status !== "active") {

            return res.status(403).json({
                message: "Chatbot is inactive"
            });

        }

        const conversation = await Conversation.create({

            chatbot: chatbotId,

            visitorId: randomUUID(),

            title: "New Conversation",

            status: "active"

        });

        return res.status(201).json({

            message: "Conversation created successfully",

            conversation

        });

    } catch (error) {

        console.error("Create conversation error:", error);

        return res.status(500).json({
            message: "Unable to create conversation"
        });

    }

};


// 2. Get Conversations

const getConversations = async (req, res) => {

    try {

        const { chatbotId } = req.params;

        if (!mongoose.isValidObjectId(chatbotId)) {

            return res.status(400).json({
                message: "Invalid chatbot ID"
            });

        }

        const isOwner = await verifyOwnership(
            chatbotId,
            req.user.id
        );

        if (!isOwner) {

            return res.status(404).json({
                message: "Chatbot not found"
            });

        }

        const conversations = await Conversation.find({

            chatbot: chatbotId

        }).sort({

            lastMessageAt: -1

        });

        return res.status(200).json(conversations);

    } catch (error) {

        console.error("Get conversations error:", error);

        return res.status(500).json({
            message: "Unable to fetch conversations"
        });

    }

};


// 3. Get Messages

const getMessages = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                message: "Invalid conversation ID"
            });

        }

        const conversation = await findOwnedConversation(
            id,
            req.user.id
        );

        if (!conversation) {

            return res.status(404).json({
                message: "Conversation not found"
            });

        }

        const messages = await Message.find({

            conversation: id

        }).sort({

            createdAt: 1,

            _id: 1

        });

        return res.status(200).json({

            conversation,

            totalMessages: messages.length,

            messages

        });

    } catch (error) {

        console.error("Get messages error:", error);

        return res.status(500).json({
            message: "Unable to fetch messages"
        });

    }

};


// 4. Close Conversation

const closeConversation = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                message: "Invalid conversation ID"
            });

        }

        const conversation = await findOwnedConversation(
            id,
            req.user.id
        );

        if (!conversation) {

            return res.status(404).json({
                message: "Conversation not found or access denied"
            });

        }

        const previousConversation =
            await Conversation.findOneAndUpdate(

                {
                    _id: conversation._id,
                    status: { $ne: "closed" }
                },

                {
                    $set: {
                        status: "closed"
                    }
                },

                {
                    new: false
                }

            );

        if (!previousConversation) {

            return res.status(200).json({

                message: "Conversation already closed",

                conversationId: id,

                status: "closed"

            });

        }

        if (
            previousConversation.status === "assigned" &&
            previousConversation.assignedAgent
        ) {

            const releasedAgent = await releaseAgent(
                previousConversation.assignedAgent
            );

            if (releasedAgent) {

                await processWaitingQueue(
                    releasedAgent.company
                );

            }

        }

        await notifyClosed(
            previousConversation._id
        );

        return res.status(200).json({

            message: "Conversation closed successfully",

            conversationId: previousConversation._id,

            status: "closed"

        });

    } catch (error) {

        console.error("Close conversation error:", error);

        return res.status(500).json({
            message: "Unable to close conversation"
        });

    }

};


// Export all controller functions

module.exports = {

    createConversation,

    getConversations,

    getMessages,

    closeConversation

};
