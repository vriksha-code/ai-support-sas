
import api from "./axios";


// Get company-specific chatbots

export const getChatbots = async (companyId) => {

    const response = await api.get(
        `/chatbots/company/${companyId}`
    );

    const chatbots = Array.isArray(response.data)
        ? response.data
        : response.data.chatbots;

    if (!Array.isArray(chatbots)) {
        throw new Error("Invalid chatbot response");
    }

    return chatbots;

};


// Get single chatbot

export const getChatbot = async (id) => {

    const response = await api.get(
        `/chatbots/${id}`
    );

    return response.data;

};


// Create chatbot

export const createChatbot = async (data) => {

    const response = await api.post(
        "/chatbots",
        data
    );

    return response.data;

};


// Update chatbot

export const updateChatbot = async (id, data) => {

    const response = await api.put(
        `/chatbots/${id}`,
        data
    );

    return response.data;

};


// Delete chatbot

export const deleteChatbot = async (id) => {

    const response = await api.delete(
        `/chatbots/${id}`
    );

    return response.data;

};


// Publish or unpublish chatbot

export const publishChatbot = async (id, isPublic) => {

    const response = await api.patch(
        `/widgets/${id}/publish`,
        { isPublic }
    );

    return response.data;

};


// Test chatbot

export const testChatbot = async (chatbotId, question) => {

    const response = await api.post(
        "/chat",
        {
            chatbotId,
            question
        }
    );

    return response.data;

};
