const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({

    conversation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Conversation",
        required: true
    },

    role: {
        type: String,
        enum: [
            "user",
            "assistant",
            "agent"
        ],
        required: true
    },
    senderAgent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Agent",
    default: null
},

    content: {
        type: String,
        required: true,
        trim: true
    },

    responseStatus: {
        type: String,
        enum: [
            "answered",
            "insufficient_knowledge",
            "error"
        ]
    },

    sources: [
        {
            chunkId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "KnowledgeChunk"
            },

            knowledgeId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "KnowledgeBase"
            },

            score: Number
        }
    ]

}, {
    timestamps: true
});

messageSchema.index({
    conversation: 1,
    createdAt: 1,
    _id: 1
});

module.exports = mongoose.model(
    "Message",
    messageSchema
);