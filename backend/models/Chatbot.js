const mongoose = require("mongoose");

const chatbotSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String
    },

    company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Company",
        required: true
    },

    isPublic: {
    type: Boolean,
    default: false
},
    instructions: {
        type: String,
        default: "You are a helpful customer support assistant."
    },

    widgetConfig: {

    primaryColor: {
        type: String,
        default: "#2563eb"
    },

    welcomeMessage: {
        type: String,
        default: "Hello! How can I help you today?"
    },

    position: {
        type: String,
        enum: ["bottom-right", "bottom-left"],
        default: "bottom-right"
    }

},

allowedDomains: {
    type: [String],
    default: []
},

publishedAt: {
    type: Date,
    default: null
},
    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "active"
    }

}, { timestamps: true });
chatbotSchema.index({
    company: 1,
    status: 1
});

module.exports = mongoose.model("Chatbot", chatbotSchema);