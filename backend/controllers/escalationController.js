
const mongoose = require("mongoose");

const Conversation = require("../models/Conversation");
const Chatbot = require("../models/Chatbot");
const Company = require("../models/Company");

const {
    escalateConversation
} = require("../services/escalationService");


const escalate = async (req, res) => {

    try {

        const { conversationId } = req.body;


        if (!mongoose.isValidObjectId(conversationId)) {

            return res.status(400).json({
                message: "Invalid conversation ID"
            });

        }


        const conversation =
            await Conversation.findById(conversationId);


        if (!conversation) {

            return res.status(404).json({
                message: "Conversation not found"
            });

        }


        const chatbot = await Chatbot.findById(
            conversation.chatbot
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

            return res.status(403).json({
                message: "Access denied"
            });

        }


        const result = await escalateConversation(

            conversationId,

            "customer_request"

        );


        if (!result.escalated) {

            return res.status(409).json({

                message: "Conversation cannot be escalated",

                ...result

            });

        }


        return res.status(200).json({

            message: result.assigned
                ? "Agent assigned successfully"
                : "Conversation added to waiting queue",

            ...result

        });


    } catch (error) {

        console.log("Escalation error:", error);

        return res.status(500).json({
            message: "Escalation failed"
        });

    }

};


module.exports = {
    escalate
};
