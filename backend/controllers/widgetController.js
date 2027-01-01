const mongoose = require("mongoose");

const Chatbot = require("../models/Chatbot");
const Company = require("../models/Company");
const {
    findOwnedChatbot
} = require("../services/ownershipService");




const updateWidgetConfig = async (req, res) => {

    try {

        const chatbot = await findOwnedChatbot(
            req.params.id,
            req.user.id
        );

        if (!chatbot) {
            return res.status(404).json({
                message: "Chatbot not found or access denied"
            });
        }

        const {
            primaryColor,
            welcomeMessage,
            position,
            allowedDomains
        } = req.body;

        if (primaryColor !== undefined) {

            if (
                typeof primaryColor !== "string" ||
                !/^#[0-9a-fA-F]{6}$/.test(primaryColor)
            ) {
                return res.status(400).json({
                    message: "Invalid primary color"
                });
            }

            chatbot.widgetConfig.primaryColor =
                primaryColor;

        }

        if (welcomeMessage !== undefined) {

            if (
                typeof welcomeMessage !== "string" ||
                !welcomeMessage.trim() ||
                welcomeMessage.length > 300
            ) {
                return res.status(400).json({
                    message: "Invalid welcome message"
                });
            }

            chatbot.widgetConfig.welcomeMessage =
                welcomeMessage.trim();

        }

        if (position !== undefined) {

            if (!["bottom-left", "bottom-right"]
                .includes(position)) {

                return res.status(400).json({
                    message: "Invalid widget position"
                });

            }

            chatbot.widgetConfig.position = position;

        }

        if (allowedDomains !== undefined) {

            if (
                !Array.isArray(allowedDomains) ||
                allowedDomains.length > 20
            ) {
                return res.status(400).json({
                    message: "Invalid allowed domains"
                });
            }

            const origins = [];

            for (const domain of allowedDomains) {

                try {

                    const url = new URL(domain);

                    if (
                        !["http:", "https:"].includes(url.protocol) ||
                        url.username ||
                        url.password ||
                        url.pathname !== "/" ||
                        url.search ||
                        url.hash
                    ) {
                        throw new Error("Invalid origin");
                    }

                    origins.push(url.origin);

                } catch {

                    return res.status(400).json({
                        message: "Provide valid website origins"
                    });

                }

            }

            chatbot.allowedDomains = [...new Set(origins)];

        }

        await chatbot.save();

        return res.status(200).json({
            message: "Widget configuration updated",
            widgetConfig: chatbot.widgetConfig,
            allowedDomains: chatbot.allowedDomains
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Unable to update widget"
        });

    }

};

const publishChatbot = async (req, res) => {

    try {

        const chatbot = await findOwnedChatbot(
            req.params.id,
            req.user.id
        );

        if (!chatbot) {

            return res.status(404).json({
                message: "Chatbot not found or access denied"
            });

        }

        const { isPublic } = req.body;

        if (typeof isPublic !== "boolean") {

            return res.status(400).json({
                message: "isPublic must be a boolean"
            });

        }

        if (isPublic) {

            if (chatbot.status !== "active") {

                return res.status(409).json({
                    message: "Activate chatbot before publishing"
                });

            }

            if (!chatbot.allowedDomains.length) {

                return res.status(400).json({
                    message: "Add at least one allowed website"
                });

            }

        }

        chatbot.isPublic = isPublic;

        chatbot.publishedAt = isPublic
            ? new Date()
            : null;

        await chatbot.save();

        return res.status(200).json({

            message: isPublic
                ? "Chatbot published successfully"
                : "Chatbot unpublished successfully",

            chatbotId: chatbot._id,

            isPublic: chatbot.isPublic,

            publishedAt: chatbot.publishedAt

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Unable to update publishing status"
        });

    }

};

const getPublicConfig = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                message: "Invalid chatbot ID"
            });

        }

        const chatbot = await Chatbot.findOne({
            _id: id,
            isPublic: true,
            status: "active"
        });

        if (
            !chatbot ||
            !await Company.exists({ _id: chatbot.company })
        ) {

            return res.status(404).json({
                message: "Chatbot unavailable"
            });

        }

        return res.status(200).json({

            chatbotId: chatbot._id,

            name: chatbot.name,

            widgetConfig: chatbot.widgetConfig

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Unable to fetch widget configuration"
        });

    }

};

const getEmbedCode = async (req, res) => {

    try {

        const chatbot = await findOwnedChatbot(
            req.params.id,
            req.user.id
        );

        if (!chatbot) {

            return res.status(404).json({
                message: "Chatbot not found or access denied"
            });

        }

        if (
            !chatbot.isPublic ||
            chatbot.status !== "active"
        ) {

            return res.status(409).json({
                message: "Publish chatbot first"
            });

        }

        const baseUrl = process.env.PUBLIC_BASE_URL
            .replace(/\/$/, "");

        const embedCode =
            `<script src="${baseUrl}/widget.js" ` +
            `data-chatbot-id="${chatbot._id}" ` +
            `defer></script>`;

        return res.status(200).json({

            message: "Integration code generated",

            chatbotId: chatbot._id,

            embedCode

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Unable to generate embed code"
        });

    }

};
module.exports = {
    updateWidgetConfig,
    publishChatbot,
    getPublicConfig,
    getEmbedCode
};