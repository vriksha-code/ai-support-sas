
import api from "./axios";


export const getWidgetChatbot = async (chatbotId) => {

    const response = await api.get(
        `/chatbots/${chatbotId}`
    );

    return response.data.chatbot || response.data;

};


export const updateWidgetConfig = async (
    chatbotId,
    config
) => {

    const response = await api.put(
        `/widgets/${chatbotId}/config`,
        config
    );

    return response.data;

};


export const publishWidget = async (
    chatbotId,
    isPublic
) => {

    const response = await api.patch(
        `/widgets/${chatbotId}/publish`,
        { isPublic }
    );

    return response.data;

};


export const getEmbedCode = async (chatbotId) => {

    const response = await api.get(
        `/widgets/${chatbotId}/embed`
    );

    const data = response.data;

    const code = typeof data === "string"
        ? data
        : data.embedCode ||
          data.script ||
          data.code;

    if (typeof code !== "string") {

        throw new Error(
            "Invalid embed code response"
        );

    }

    return code;

};
