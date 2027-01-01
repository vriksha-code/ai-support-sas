const mongoose = require("mongoose");

const knowledgeChunkSchema = new mongoose.Schema({

    knowledge: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "KnowledgeBase",
        required: true
    },

    chatbot: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Chatbot",
        required: true
    },

    content: {
        type: String,
        required: true,
        trim: true
    },

    chunkIndex: {
        type: Number,
        required: true,
        min: 0
    },

    embedding: {
        type: [Number],
        default: []
    }

}, { timestamps: true });

knowledgeChunkSchema.index({ chatbot: 1 });

knowledgeChunkSchema.index(
    { knowledge: 1, chunkIndex: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "KnowledgeChunk",
    knowledgeChunkSchema
);