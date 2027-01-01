import api from "./axios";

export const getAnalytics = async (
    chatbotId,
    days = 7,
    signal
) => {

    const response = await api.get(

        `/analytics/chatbot/${chatbotId}`,

        {
            params: { days },
            signal
        }

    );

    return response.data;

};