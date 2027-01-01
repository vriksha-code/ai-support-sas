const mongoose = require("mongoose");

const Chatbot = require("../models/Chatbot");

const Company = require("../models/Company");

const {
    semanticSearch
} = require("../services/searchService");


const searchKnowledge = async (req, res) => {

    try {

        const {
            chatbotId,
            question,
            topK = 5
        } = req.body;

        // Validate required fields
        if (
            !chatbotId ||
            typeof question !== "string" ||
            !question.trim()
        ) {
            return res.status(400).json({
                message: "Chatbot ID and question are required"
            });
        }

        // Validate chatbot ID
        if (!mongoose.isValidObjectId(chatbotId)) {
            return res.status(400).json({
                message: "Invalid chatbot ID"
            });
        }

        // Validate topK
        if (
            !Number.isInteger(topK) ||
            topK < 1 ||
            topK > 10
        ) {
            return res.status(400).json({
                message: "topK must be an integer between 1 and 10"
            });
        }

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

        // Perform semantic search
      



        const searchResult = await semanticSearch(
         chatbotId,
         question.trim(),
        topK
        );

// No relevant knowledge found
    if (!searchResult.hasRelevantKnowledge) {

    return res.status(200).json({
        message: "No relevant knowledge found",
        question,
        hasRelevantKnowledge: false,
        bestScore: searchResult.bestScore,
        threshold: searchResult.threshold,
        totalScanned: searchResult.totalScanned,
        totalResults: 0,
        results: [],
        fallbackMessage:
            "I couldn't find enough information to answer your question. Could you provide more details or contact customer support?"
    });
}

// Relevant knowledge found
        return res.status(200).json({
        message: "Search completed successfully",
        question,
        hasRelevantKnowledge: true,
        bestScore: searchResult.bestScore,
        threshold: searchResult.threshold,
        totalScanned: searchResult.totalScanned,
        totalResults: searchResult.results.length,
        results: searchResult.results
    });
    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Error performing semantic search"
        });
    }
};


module.exports = {
    searchKnowledge
};