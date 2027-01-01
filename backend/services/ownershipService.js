const mongoose = require("mongoose");

const Company = require("../models/Company");

const Chatbot = require("../models/Chatbot");

const Conversation = require("../models/Conversation");


const findOwnedCompany = async (companyId, userId) => {

    if (

        !mongoose.isValidObjectId(companyId) ||

        !mongoose.isValidObjectId(userId)

    ) {

        return null;

    }

    return Company.findOne({

        _id: companyId,

        owner: userId

    });

};


const findOwnedChatbot = async (chatbotId, userId) => {

    if (!mongoose.isValidObjectId(chatbotId)) {

        return null;

    }

    const chatbot = await Chatbot.findById(chatbotId);

    if (!chatbot) {

        return null;

    }

    const company = await findOwnedCompany(

        chatbot.company,

        userId

    );

    return company ? chatbot : null;

};


const findOwnedConversation = async (

    conversationId,

    userId

) => {

    if (!mongoose.isValidObjectId(conversationId)) {

        return null;

    }

    const conversation = await Conversation.findById(
        conversationId
    );

    if (!conversation) {

        return null;

    }

    const chatbot = await findOwnedChatbot(

        conversation.chatbot,

        userId

    );

    return chatbot ? conversation : null;

};


module.exports = {

    findOwnedCompany,

    findOwnedChatbot,

    findOwnedConversation

};