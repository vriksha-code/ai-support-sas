const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    tokenVersion: {
    type: Number,
    default: 0,
    min: 0
},
    
    password: {
        type: String,
        required: true
    },    preferences: {

        timezone: {
            type: String,
            default: "Asia/Kolkata"
        },

        emailNotifications: {
            type: Boolean,
            default: true
        }

    }

}, { timestamps: true });


module.exports = mongoose.model("User", userSchema);