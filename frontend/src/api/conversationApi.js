
import api from "./axios";


// Get conversations for selected chatbot

export const getConversations = async (chatbotId, signal) => {

    const response = await api.get(
        `/conversations/chatbot/${chatbotId}`,
        { signal }
    );

    const conversations = Array.isArray(response.data)
        ? response.data
        : response.data.conversations;

    if (!Array.isArray(conversations)) {
        throw new Error("Invalid conversation response");
    }

    return conversations;

};


// Get conversation messages

export const getMessages = async (conversationId, signal) => {

    const response = await api.get(
        `/conversations/${conversationId}/messages`,
        { signal }
    );

    const messages = Array.isArray(response.data)
        ? response.data
        : response.data.messages;

    if (!Array.isArray(messages)) {
        throw new Error("Invalid message response");
    }

    return messages;

};


// Close conversation

export const closeConversation = async (conversationId) => {

    const response = await api.patch(
        `/conversations/${conversationId}/close`
    );

    return response.data;

};


// Request human agent

export const escalateConversation = async (conversationId) => {

    const response = await api.post(
        "/escalations",
        { conversationId }
    );

    return response.data;

};
