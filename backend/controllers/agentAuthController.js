const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const Agent = require("../models/Agent");
const Company = require("../models/Company");
const {
    processWaitingQueue
} = require("../services/assignmentService");
const loginAgent = async (req, res) => {

    try {

        const { companyId, companyCode, email, password } = req.body || {};
        const hasCompanyId = typeof companyId === "string" &&
            mongoose.isValidObjectId(companyId);
        const normalizedCompanyCode = typeof companyCode === "string"
            ? companyCode.trim().toUpperCase()
            : "";
        const normalizedEmail = typeof email === "string"
            ? email.trim().toLowerCase()
            : "";

        if (
            (!hasCompanyId && !normalizedCompanyCode) ||
            normalizedCompanyCode.length > 64 ||
            typeof email !== "string" ||
            !normalizedEmail ||
            normalizedEmail.length > 254 ||
            typeof password !== "string" ||
            !password ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        const company = hasCompanyId
            ? await Company.findById(companyId)
            : await Company.findOne({
                companyCode: normalizedCompanyCode
            });

        if (!company) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        const agent = await Agent.findOne({

            company: company._id,

            email: normalizedEmail,

            isActive: true

        }).select("+password");


        if (!agent) {

            return res.status(401).json({
                message: "Invalid credentials"
            });

        }


        const isMatch = await bcrypt.compare(
            password,
            agent.password
        );


        if (!isMatch) {

            return res.status(401).json({
                message: "Invalid credentials"
            });

        }


        const token = jwt.sign(

            {
                id: agent._id,
                companyId: agent.company,
                role: "agent",
                tokenVersion: agent.tokenVersion ?? 0,

                sessionRole: "agent"
            },

            process.env.AGENT_JWT_SECRET,

            {
                expiresIn: "1d",
                algorithm: "HS256"
            }

        );


        return res.status(200).json({

            message: "Agent login successful",

            token,

            agent: {
                id: agent._id,
                name: agent.name,
                email: agent.email,
                company: agent.company,
                availability: agent.availability,
                activeChats: agent.activeChats,
                maxChats: agent.maxChats
            }

        });


    } catch (error) {

        console.log("Agent login error:", error);

        return res.status(500).json({
            message: "Unable to login"
        });

    }

};
const getAgentProfile = async (req, res) => {

    try {

        return res.status(200).json({

            message: "Agent profile fetched successfully",

            agent: req.agent

        });

    } catch (error) {

        return res.status(500).json({
            message: "Unable to fetch agent profile"
        });

    }

};

const updateAvailability = async (req, res) => {

    try {

        const { availability } = req.body;

        const allowedStatuses = [
            "online",
            "offline",
            "busy"
        ];

        if (!allowedStatuses.includes(availability)) {
            return res.status(400).json({
                message: "Invalid availability status"
            });
        }

        const filter = {
            _id: req.agent._id,
            isActive: true
        };

        if (availability === "offline") {
            filter.activeChats = 0;
        }

        const agent = await Agent.findOneAndUpdate(
            filter,
            {
                $set: { availability }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!agent) {
            return res.status(409).json({
                message: "Agent unavailable or still has assigned conversations"
            });
        }

        // NEW: Process waiting customers

        let queueAssignments = [];

        if (availability === "online") {

            queueAssignments = await processWaitingQueue(
                agent.company
            );

        }

        // NEW: Fetch updated agent workload

        const updatedAgent = await Agent.findById(
            agent._id
        );

        return res.status(200).json({
            message: "Availability updated successfully",
            agent: updatedAgent,
            queueAssignments
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Unable to update availability"
        });

    }

};

module.exports = {

    loginAgent,

    getAgentProfile,

    updateAvailability

};