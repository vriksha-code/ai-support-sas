const mongoose = require("mongoose");

const agentSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },

    password: {
        type: String,
        required: true,
        select: false
    },
    tokenVersion: {
    type: Number,
    default: 0,
    min: 0
},

    company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Company",
        required: true
    },

    chatbots: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Chatbot"
        }
    ],

    availability: {
        type: String,
        enum: ["online", "offline", "busy"],
        default: "offline"
    },

    activeChats: {
        type: Number,
        default: 0,
        min: 0
    },

    maxChats: {
        type: Number,
        default: 3,
        min: 1,
        max: 10
    },

    isActive: {
        type: Boolean,
        default: true
    },

    lastAssignedAt: {
        type: Date,
        default: null
    }

}, {
    timestamps: true
});


agentSchema.index(
    { company: 1, email: 1 },
    { unique: true }
);


agentSchema.index({

    company: 1,

    chatbots: 1,

    isActive: 1,

    availability: 1

});


module.exports = mongoose.model(
    "Agent",
    agentSchema
);