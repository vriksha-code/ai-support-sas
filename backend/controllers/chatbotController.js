const Chatbot = require("../models/Chatbot");
const Company = require("../models/Company");
const mongoose = require("mongoose");

const KnowledgeBase = require("../models/KnowledgeBase");
const KnowledgeChunk = require("../models/KnowledgeChunk");
const Conversation = require("../models/Conversation");
const Agent = require("../models/Agent");

const createChatbot = async (req, res) => {
    try {
        const {
            name,
            description,
            companyId,
            instructions
        } = req.body;

        if (!name || !companyId) {
            return res.status(400).json({
                message: "Name and company ID are required"
            });
        }

        // Check whether the user owns the company
        const company = await Company.findOne({
            _id: companyId,
            owner: req.user.id
        });

        if (!company) {
            return res.status(404).json({
                message: "Company not found"
            });
        }

        // Create chatbot
        const chatbot = await Chatbot.create({
            name,
            description,
            company: companyId,
            instructions
        });

        res.status(201).json({
            message: "Chatbot created successfully",
            chatbot
        });

    } catch (error) {
        res.status(500).json({
            message: "Error creating chatbot"
        });
    }
};
const getChatbots = async (req, res) => {
    try {
        const { companyId } = req.params;

        const company = await Company.findOne({
            _id: companyId,
            owner: req.user.id
        });

        if (!company) {
            return res.status(404).json({
                message: "Company not found"
            });
        }

        const chatbots = await Chatbot.find({
            company: companyId
        });

        res.status(200).json(chatbots);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching chatbots"
        });
    }
};

const getChatbot = async (req, res) => {
    try {
        const chatbot = await Chatbot.findById(req.params.id);

        if (!chatbot) {
            return res.status(404).json({
                message: "Chatbot not found"
            });
        }

        const company = await Company.findOne({
            _id: chatbot.company,
            owner: req.user.id
        });

        if (!company) {
            return res.status(404).json({
                message: "Chatbot not found"
            });
        }

        res.status(200).json(chatbot);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching chatbot"
        });
    }
};

const updateChatbot = async (req, res) => {
    try {
        const chatbot = await Chatbot.findById(req.params.id);

        if (!chatbot) {
            return res.status(404).json({
                message: "Chatbot not found"
            });
        }

        const company = await Company.findOne({
            _id: chatbot.company,
            owner: req.user.id
        });

        if (!company) {
            return res.status(404).json({
                message: "Chatbot not found"
            });
        }

        const { name, description, instructions, status } = req.body;

        if (name !== undefined) chatbot.name = name;
        if (description !== undefined) chatbot.description = description;
        if (instructions !== undefined) chatbot.instructions = instructions;
        if (status !== undefined) chatbot.status = status;

        await chatbot.save();

        res.status(200).json({
            message: "Chatbot updated successfully",
            chatbot
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating chatbot"
        });
    }
};


const deleteChatbot = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({

                message: "Invalid chatbot ID"

            });

        }

        const chatbot = await Chatbot.findById(id);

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

                message: "Chatbot not found or access denied"

            });

        }


        // Prevent deletion of published chatbots

        if (chatbot.isPublic) {

            return res.status(409).json({

                message:
                    "Unpublish the chatbot before deleting it"

            });

        }


        // Check dependencies

        const [

            knowledgeExists,

            chunkExists,

            conversationExists,

            agentExists

        ] = await Promise.all([

            KnowledgeBase.exists({
                chatbot: chatbot._id
            }),

            KnowledgeChunk.exists({
                chatbot: chatbot._id
            }),

            Conversation.exists({
                chatbot: chatbot._id
            }),

            Agent.exists({
                chatbots: chatbot._id
            })

        ]);


        if (
            knowledgeExists ||
            chunkExists ||
            conversationExists ||
            agentExists
        ) {

            return res.status(409).json({

                message:
                    "Chatbot contains knowledge, conversations " +
                    "or assigned agents and cannot be deleted"

            });

        }


        const deletedChatbot =
            await Chatbot.findOneAndDelete({

                _id: chatbot._id,

                company: company._id,

                isPublic: false

            });

        if (!deletedChatbot) {

            return res.status(409).json({

                message: "Chatbot changed or no longer exists"

            });

        }


        return res.status(200).json({

            message: "Chatbot deleted successfully"

        });

    } catch (error) {

        console.error("Delete chatbot error:", error);

        return res.status(500).json({

            message: "Unable to delete chatbot"

        });

    }

};


module.exports = {
    createChatbot,
    getChatbots,
    getChatbot,
    updateChatbot,
    deleteChatbot
};