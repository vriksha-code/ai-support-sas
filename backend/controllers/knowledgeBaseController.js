const KnowledgeBase = require("../models/KnowledgeBase");
const {
    findOwnedChatbot
} = require("../services/ownershipService");
const Chatbot = require("../models/Chatbot");
const Company = require("../models/Company");
const { PDFParse } = require("pdf-parse");
const csv = require("csv-parser");
const { Readable } = require("stream");


const {
    createChunks,
    deleteChunks,
    updateChunks
} = require("../services/chunkService");

const mongoose = require("mongoose");
const verifyOwnership = async (chatbotId, userId) => {

    const chatbot = await findOwnedChatbot(
        chatbotId,
        userId
    );

    return !!chatbot;

};

const addKnowledge = async (req, res) => {
    try {
        const { chatbotId, title, content } = req.body;

        if (!chatbotId || !title || !content) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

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

        const knowledge = await KnowledgeBase.create({
            chatbot: chatbotId,
            title,
            content,
            sourceType: "text"
        });

        const chunks = await createChunks(knowledge);

        res.status(201).json({
            message: "Knowledge added successfully",
            knowledge,
            totalChunks: chunks.length
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Error adding knowledge"
        });
    }
};

const getKnowledge = async (req, res) => {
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

        const knowledge = await KnowledgeBase.find({
            chatbot: chatbotId
        });

        res.status(200).json(knowledge);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching knowledge"
        });
    }
};

const getSingleKnowledge = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid knowledge ID"
            });
        }

        const knowledge = await KnowledgeBase.findById(
            req.params.id
        );

        if (!knowledge || !(await verifyOwnership(
            knowledge.chatbot,
            req.user.id
        ))) {
            return res.status(404).json({
                message: "Knowledge not found"
            });
        }

        res.status(200).json(knowledge);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching knowledge"
        });
    }
};

const updateKnowledge = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid knowledge ID"
            });
        }

        const knowledge = await KnowledgeBase.findById(
            req.params.id
        );

        if (!knowledge || !(await verifyOwnership(
            knowledge.chatbot,
            req.user.id
        ))) {
            return res.status(404).json({
                message: "Knowledge not found"
            });
        }

        const { title, content } = req.body;

        if (title !== undefined) {
            knowledge.title = title;
        }

        if (content !== undefined) {
            knowledge.content = content;
        }

        await knowledge.save();
        const chunks = await updateChunks(knowledge);

        res.status(200).json({
            message: "Knowledge updated successfully",
            knowledge,
            totalChunks: chunks.length
        });

    } catch (error) {
        res.status(
            error.name === "ValidationError" ? 400 : 500
        ).json({
            message: "Error updating knowledge"
        });
    }
};

const deleteKnowledge = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid knowledge ID"
            });
        }

        const knowledge = await KnowledgeBase.findById(
            req.params.id
        );

        if (!knowledge || !(await verifyOwnership(
            knowledge.chatbot,
            req.user.id
        ))) {
            return res.status(404).json({
                message: "Knowledge not found"
            });
        }

        await deleteChunks(knowledge._id);
        await knowledge.deleteOne();

        res.status(200).json({
            message: "Knowledge deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Error deleting knowledge"
        });
    }
};

const uploadPDF = async (req, res) => {

    let parser;

    try {

        const { chatbotId } = req.body;

        if (!chatbotId || !req.file?.buffer?.length) {

            return res.status(400).json({

                message: "Chatbot ID and PDF are required"

            });

        }


        // Validate chatbot ID

        if (!mongoose.isValidObjectId(chatbotId)) {

            return res.status(400).json({

                message: "Invalid chatbot ID"

            });

        }


        // Check ownership

        const isOwner = await verifyOwnership(

            chatbotId,

            req.user.id

        );

        if (!isOwner) {

            return res.status(404).json({

                message: "Chatbot not found"

            });

        }


        // Check PDF signature

        if (

            req.file.buffer.subarray(0, 5).toString()
            !== "%PDF-"

        ) {

            return res.status(415).json({

                message: "Invalid PDF file"

            });

        }


        // Extract PDF text

        parser = new PDFParse({

            data: req.file.buffer

        });

        const result = await parser.getText();

        const text = result.text;


        // Check readable text

        if (!text.trim()) {

            return res.status(400).json({

                message: "No readable text found in PDF"

            });

        }


        // NEW: Check maximum text length

        if (text.length > 200000) {

            return res.status(400).json({

                message: "PDF contains too much text. Split it into smaller files."

            });

        }


        // Store original knowledge

        const knowledge = await KnowledgeBase.create({

            chatbot: chatbotId,

            title: req.file.originalname,

            content: text,

            sourceType: "pdf"

        });


        // Generate chunks and embeddings

        const chunks = await createChunks(knowledge);

        console.log("PDF chunks created:", chunks.length);


        return res.status(201).json({

            message: "PDF uploaded successfully",

            knowledge,

            totalChunks: chunks.length

        });

    } catch (error) {

        console.error("PDF processing error:", error.name);

        return res.status(500).json({

            message: "Error processing PDF"

        });

    } finally {

        if (parser) {

            try {

                await parser.destroy();

            } catch {

                console.error("PDF parser cleanup failed");

            }

        }

    }

};

const uploadCSV = async (req, res) => {

    try {

        const { chatbotId } = req.body;


        // Check required fields

        if (!chatbotId || !req.file?.buffer?.length) {

            return res.status(400).json({

                message: "Chatbot ID and CSV file are required"

            });

        }


        // Validate chatbot ID

        if (!mongoose.isValidObjectId(chatbotId)) {

            return res.status(400).json({

                message: "Invalid chatbot ID"

            });

        }


        // Check ownership

        const isOwner = await verifyOwnership(

            chatbotId,

            req.user.id

        );

        if (!isOwner) {

            return res.status(404).json({

                message: "Chatbot not found"

            });

        }


        const products = [];


        // Read CSV file from memory

        const stream = Readable.from([req.file.buffer])

            .pipe(csv({

                strict: true,

                mapHeaders: ({ header }) =>

                    header.replace(/^\uFEFF/, "")

                        .trim()

                        .toLowerCase()

            }));


        // Process CSV rows

        try {

            for await (const row of stream) {


                // NEW: Maximum 5000 products

                if (products.length >= 5000) {

                    return res.status(400).json({

                        message: "CSV cannot contain more than 5000 rows"

                    });

                }


                // Validate product name

                if (

                    typeof row.name !== "string" ||

                    !row.name.trim()

                ) {

                    return res.status(400).json({

                        message: "Every product must have a name"

                    });

                }


                products.push({

                    chatbot: chatbotId,

                    title: row.name.trim(),

                    content: Object.entries(row)

                        .map(([key, value]) =>
                            `${key}: ${value}`
                        )

                        .join(", "),

                    sourceType: "csv"

                });

            }

        } catch {

            return res.status(400).json({

                message: "Invalid CSV format"

            });

        }


        // Check empty CSV

        if (products.length === 0) {

            return res.status(400).json({

                message: "CSV file is empty"

            });

        }


        // Store products in MongoDB

        const knowledge =
            await KnowledgeBase.insertMany(products);


        // Generate chunks and embeddings

        let totalChunks = 0;

        for (const item of knowledge) {

            const chunks = await createChunks(item);

            totalChunks += chunks.length;

        }


        return res.status(201).json({

            message: "CSV uploaded successfully",

            totalProducts: knowledge.length,

            totalChunks

        });

    } catch (error) {

        console.error("CSV processing error:", error.name);

        return res.status(500).json({

            message: "Error processing CSV"

        });

    }

};
module.exports = {
    addKnowledge,
    getKnowledge,
    getSingleKnowledge,
    updateKnowledge,
    deleteKnowledge,
    uploadPDF,
    uploadCSV
};