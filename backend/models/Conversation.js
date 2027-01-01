const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema({

    chatbot: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Chatbot",
        required: true
    },

    visitorId: {
        type: String,
        required: true
    },

    title: {
        type: String,
        default: "New Conversation"
    },

    status: {
        type: String,
        enum: [
            "active",
            "waiting_for_agent",
            "assigned",
            "closed"
        ],
        default: "active"
    },

    lastMessageAt: {
        type: Date,
        default: Date.now
    },
    assignedAgent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Agent",
    default: null
},

escalationReason: {
    type: String,
    enum: [
        "insufficient_knowledge",
        "customer_request",
        "ai_error"
    ]
},

escalatedAt: {
    type: Date,
    default: null
},

assignedAt: {
    type: Date,
    default: null
}

}, {
    timestamps: true
});

conversationSchema.index({

    chatbot: 1,

    lastMessageAt: -1

});


conversationSchema.index({

    chatbot: 1,

    status: 1,

    escalatedAt: 1,

    _id: 1

});


conversationSchema.index({

    assignedAgent: 1,

    status: 1

});
module.exports = mongoose.model(
    "Conversation",
    conversationSchema
);