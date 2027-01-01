const Message = require("../models/Message");

const Conversation = require("../models/Conversation");
const {
    notifyNewMessage
} = require("../utils/socketEvents");


const getConversationHistory = async (conversationId) => {

    const limit = Number(
        process.env.CHAT_HISTORY_LIMIT || 6
    );

    if (!Number.isInteger(limit) || limit < 1 || limit > 20) {
        throw new Error("Invalid chat history limit");
    }

    const messages = await Message.find({

        conversation: conversationId

    })
        .sort({
            createdAt: -1,
            _id: -1
        })
        .limit(limit)
        .select("role content")
        .lean();

    return messages.reverse();
};



const saveMessage = async (

    conversationId,

    role,

    content,

    responseStatus,

    sources = []

) => {

    const message = await Message.create({

        conversation: conversationId,

        role,

        content,

        responseStatus,

        sources

    });

    await Conversation.findByIdAndUpdate(

        conversationId,

        {
            $max: {
                lastMessageAt: message.createdAt
            }
        }

    );

    // NEW: Send real-time notification

    await notifyNewMessage(message);

    return message;

};



module.exports = {

    getConversationHistory,

    saveMessage

};