const mongoose = require("mongoose");

const knowledgeBaseSchema = new mongoose.Schema({

    chatbot: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Chatbot",
        required: true
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    content: {
        type: String,
        required: true,
        trim: true
    },

    sourceType: {
        type: String,
        enum: ["text", "pdf", "csv"],
        default: "text"
    }

}, { timestamps: true });
knowledgeBaseSchema.index({

    chatbot: 1

});

module.exports = mongoose.model(
    "KnowledgeBase",
    knowledgeBaseSchema
);