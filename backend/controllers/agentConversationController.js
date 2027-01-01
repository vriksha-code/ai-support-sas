const mongoose = require("mongoose");

const Agent = require("../models/Agent");
const Chatbot = require("../models/Chatbot");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");

const {
    releaseAgent,
    processWaitingQueue
} = require("../services/assignmentService");
const {
    notifyNewMessage,
    notifyClosed
} = require("../utils/socketEvents");

const getAgentDashboard = async (req, res) => {

    try {

        const agent = await Agent.findById(
            req.agent._id
        );

        const activeConversations =
            await Conversation.countDocuments({

                assignedAgent: agent._id,

                status: "assigned"

            });


        const resolvedConversations =
            await Conversation.countDocuments({

                assignedAgent: agent._id,

                status: "closed"

            });


        return res.status(200).json({

            message: "Dashboard fetched successfully",

            agent: {
                id: agent._id,
                name: agent.name,
                availability: agent.availability
            },

            statistics: {

                activeConversations,

                resolvedConversations,

                maxChats: agent.maxChats,

                availableSlots: Math.max(
                    0,
                    agent.maxChats - agent.activeChats
                )

            }

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Unable to fetch dashboard"
        });

    }

};

const getAssignedConversations = async (req, res) => {

    try {

        const status = req.query.status || "assigned";

        if (!["assigned", "closed"].includes(status)) {

            return res.status(400).json({
                message: "Invalid conversation status"
            });

        }


        const conversations = await Conversation.find({

            assignedAgent: req.agent._id,

            status: status

        })
        .populate("chatbot", "name")
        .sort({ lastMessageAt: -1 });


        return res.status(200).json({

            message: "Conversations fetched successfully",

            totalConversations: conversations.length,

            conversations

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Unable to fetch conversations"
        });

    }

};

const getConversationMessages = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                message: "Invalid conversation ID"
            });

        }


        const conversation = await Conversation.findOne({

            _id: id,

            assignedAgent: req.agent._id,

            status: { $in: ["assigned", "closed"] }

        });


        if (!conversation) {

            return res.status(404).json({
                message: "Conversation not found or access denied"
            });

        }


        const messages = await Message.find({

            conversation: conversation._id

        })
        .select("-sources")
        .populate("senderAgent", "name")
        .sort({
            createdAt: 1,
            _id: 1
        });


        return res.status(200).json({

            message: "Messages fetched successfully",

            conversation,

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

const sendAgentMessage = async (req, res) => {

    try {

        const { id } = req.params;

        const { content } = req.body;


        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                message: "Invalid conversation ID"
            });

        }


        if (
            typeof content !== "string" ||
            !content.trim() ||
            content.trim().length > 2000
        ) {

            return res.status(400).json({
                message: "Valid message is required (maximum 2000 characters)"
            });

        }


        // Verify that this conversation
        // belongs to the logged-in agent

        const conversation = await Conversation.findOne({

            _id: id,

            assignedAgent: req.agent._id,

            status: "assigned"

        });


        if (!conversation) {

            return res.status(404).json({
                message: "Active assigned conversation not found"
            });

        }


        // Save human agent message

        const message = await Message.create({

            conversation: conversation._id,

            role: "agent",

            content: content.trim(),

            senderAgent: req.agent._id

        });


        // Update conversation activity

        await Conversation.updateOne(

            { _id: conversation._id },

            {
                $max: {
                    lastMessageAt: message.createdAt
                }
            }

        );


        await message.populate(
            "senderAgent",
            "name"
        );
            await notifyNewMessage(message);

        return res.status(201).json({

            message: "Agent message sent successfully",

            data: message

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Unable to send message"
        });

    }

};


const resolveConversation = async (req, res) => {

    try {

        const { id } = req.params;


        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                message: "Invalid conversation ID"
            });

        }


        const conversation =
            await Conversation.findOneAndUpdate(

                {
                    _id: id,

                    assignedAgent: req.agent._id,

                    status: "assigned"
                },

                {
                    $set: {
                        status: "closed"
                    }
                },

                {
                    new: true
                }

            );


        if (!conversation) {

            return res.status(404).json({
                message: "Assigned conversation not found or already closed"
            });

        }

        await notifyClosed(
    conversation._id
);
        // Release agent capacity

        const agent = await releaseAgent(
            req.agent._id
        );


        // Assign waiting customers

        let queueAssignments = [];

        if (agent) {

            queueAssignments = await processWaitingQueue(
                agent.company
            );

        }


        return res.status(200).json({

            message: "Conversation resolved successfully",

            conversation,

            queueAssignments

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Unable to resolve conversation"
        });

    }

};
module.exports = {
    getAgentDashboard,
    getAssignedConversations,
    getConversationMessages,
    sendAgentMessage,
    resolveConversation
};