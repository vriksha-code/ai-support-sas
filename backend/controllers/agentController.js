const mongoose = require("mongoose");

const bcrypt = require("bcrypt");

const Agent = require("../models/Agent");

const Company = require("../models/Company");

const Chatbot = require("../models/Chatbot");

const verifyCompanyOwnership = async (
    companyId,
    userId
) => {

    return await Company.findOne({
        _id: companyId,
        owner: userId
    });

};


const findOwnedAgent = async (agentId, userId) => {

    const agent = await Agent.findById(agentId);

    if (!agent) {
        return null;
    }

    const company = await verifyCompanyOwnership(
        agent.company,
        userId
    );

    return company ? agent : null;

};


const validateChatbots = async (companyId, chatbotIds) => {

    if (!Array.isArray(chatbotIds)) {
        return false;
    }

    if (
        chatbotIds.some(
            id => !mongoose.isValidObjectId(id)
        )
    ) {
        return false;
    }

    const uniqueIds = [
        ...new Set(chatbotIds.map(String))
    ];

    const count = await Chatbot.countDocuments({
        _id: { $in: uniqueIds },
        company: companyId
    });

    return count === uniqueIds.length;

};
const createAgent = async (req, res) => {

    try {

        const {
            name,
            email,
            password,
            companyId,
            chatbotIds = [],
            maxChats = 3
        } = req.body;


        if (
            typeof name !== "string" ||
            !name.trim() ||
            typeof email !== "string" ||
            !email.trim() ||
            typeof password !== "string" ||
            !companyId
        ) {

            return res.status(400).json({
                message: "Required fields are missing"
            });

        }


        if (password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72) {

            return res.status(400).json({
                message: "Password must be at least 8 characters and at most 72 bytes"
            });

        }


        if (!mongoose.isValidObjectId(companyId)) {

            return res.status(400).json({
                message: "Invalid company ID"
            });

        }


        if (
            !Number.isInteger(maxChats) ||
            maxChats < 1 ||
            maxChats > 10
        ) {

            return res.status(400).json({
                message: "maxChats must be between 1 and 10"
            });

        }


        const company = await verifyCompanyOwnership(
            companyId,
            req.user.id
        );

        if (!company) {

            return res.status(404).json({
                message: "Company not found"
            });

        }


        const validChatbots = await validateChatbots(
            companyId,
            chatbotIds
        );

        if (!validChatbots) {

            return res.status(400).json({
                message: "Invalid chatbot assignment"
            });

        }


        const normalizedEmail =
            email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {

            return res.status(400).json({
                message: "Invalid email address"
            });

        }


        const existingAgent = await Agent.findOne({

            company: companyId,

            email: normalizedEmail

        });

        if (existingAgent) {

            return res.status(409).json({
                message: "Agent already exists"
            });

        }


        const hashedPassword = await bcrypt.hash(
            password,
            12
        );


        const agent = await Agent.create({

            name: name.trim(),

            email: normalizedEmail,

            password: hashedPassword,

            company: companyId,

            chatbots: [...new Set(chatbotIds.map(String))],

            maxChats

        });


        const safeAgent = agent.toObject();

        delete safeAgent.password;


        return res.status(201).json({

            message: "Agent created successfully",

            agent: safeAgent

        });


    } catch (error) {

        console.log(error);

        if (error.code === 11000) {

            return res.status(409).json({
                message: "Agent already exists"
            });

        }

        return res.status(500).json({
            message: "Unable to create agent"
        });

    }

};

const getAgents = async (req, res) => {

    try {

        const { companyId } = req.params;

        if (!mongoose.isValidObjectId(companyId)) {

            return res.status(400).json({
                message: "Invalid company ID"
            });

        }


        const company = await verifyCompanyOwnership(
            companyId,
            req.user.id
        );

        if (!company) {

            return res.status(404).json({
                message: "Company not found"
            });

        }


        const agents = await Agent.find({
            company: companyId
        })
        .populate("chatbots", "name status")
        .sort({ createdAt: -1 });


        return res.status(200).json(agents);


    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Unable to fetch agents"
        });

    }

};
const updateAgent = async (req, res) => {

    try {

        const { id } = req.params;

        const {
            name,
            chatbotIds,
            maxChats
        } = req.body;


        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                message: "Invalid agent ID"
            });

        }


        const agent = await findOwnedAgent(
            id,
            req.user.id
        );

        if (!agent) {

            return res.status(404).json({
                message: "Agent not found"
            });

        }


        if (name !== undefined) {

            if (
                typeof name !== "string" ||
                !name.trim()
            ) {

                return res.status(400).json({
                    message: "Invalid agent name"
                });

            }

            agent.name = name.trim();

        }


        if (chatbotIds !== undefined) {

            const validChatbots =
                await validateChatbots(
                    agent.company,
                    chatbotIds
                );

            if (!validChatbots) {

                return res.status(400).json({
                    message: "Invalid chatbot assignment"
                });

            }

            if (agent.activeChats > 0) {

                return res.status(409).json({
                    message: "Resolve assigned chats before changing chatbot assignments"
                });

            }

            agent.chatbots = [
                ...new Set(chatbotIds.map(String))
            ];

        }


        if (maxChats !== undefined) {

            if (
                !Number.isInteger(maxChats) ||
                maxChats < 1 ||
                maxChats > 10 ||
                maxChats < agent.activeChats
            ) {

                return res.status(400).json({
                    message: "Invalid maximum chat capacity"
                });

            }

            agent.maxChats = maxChats;

        }


        await agent.save();


        return res.status(200).json({

            message: "Agent updated successfully",

            agent

        });


    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Unable to update agent"
        });

    }

};
const deactivateAgent = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                message: "Invalid agent ID"
            });

        }


        const agent = await findOwnedAgent(
            id,
            req.user.id
        );

        if (!agent) {

            return res.status(404).json({
                message: "Agent not found"
            });

        }


        if (agent.activeChats > 0) {

            return res.status(409).json({
                message: "Agent still has assigned conversations"
            });

        }


        agent.isActive = false;

        agent.availability = "offline";

        await agent.save();


        return res.status(200).json({

            message: "Agent deactivated successfully"

        });


    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Unable to deactivate agent"
        });

    }

};
const activateAgent = async (req, res) => {

    try {

        const { id } = req.params;

        const agent = await Agent.findById(id);

        if (!agent) {
            return res.status(404).json({
                message: "Agent not found"
            });
        }

        const company = await Company.findOne({
            _id: agent.company,
            owner: req.user.id
        });

        if (!company) {
            return res.status(404).json({
                message: "Agent not found or access denied"
            });
        }

        agent.isActive = true;

        agent.availability = "offline";

        await agent.save();

        return res.status(200).json({
            message: "Agent activated successfully"
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Unable to activate agent"
        });

    }

};
module.exports = {
    createAgent,
    getAgents,
    updateAgent,
    deactivateAgent,activateAgent
};