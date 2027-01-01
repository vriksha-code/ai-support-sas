
import api from "./agentAxios";


export const loginAgent = async (data) => {

    const response = await api.post(
        "/agent-auth/login",
        data
    );

    return response.data;

};


export const getAgentProfile = async () => {

    const response = await api.get(
        "/agent-auth/profile"
    );

    return response.data.agent || response.data;

};


export const updateAvailability = async (availability) => {

    const response = await api.patch(
        "/agent-auth/availability",
        { availability }
    );

    return response.data;

};


export const getAgentDashboard = async (signal) => {

    const response = await api.get(
        "/agent-conversations/dashboard",
        { signal }
    );

    return response.data.stats || response.data;

};


export const getAssignedConversations = async (
    status = "assigned",
    signal
) => {

    const response = await api.get(
        "/agent-conversations",
        {
            params: { status },
            signal
        }
    );

    const data = response.data.conversations ||
        response.data;

    if (!Array.isArray(data)) {
        throw new Error("Invalid conversation response");
    }

    return data;

};


export const getAgentMessages = async (id, signal) => {

    const response = await api.get(
        `/agent-conversations/${id}/messages`,
        { signal }
    );

    const data = response.data.messages ||
        response.data;

    if (!Array.isArray(data)) {
        throw new Error("Invalid message response");
    }

    return data;

};


export const sendAgentMessage = async (id, content) => {

    const response = await api.post(
        `/agent-conversations/${id}/messages`,
        { content }
    );

    return response.data;

};


export const resolveConversation = async (id) => {

    const response = await api.patch(
        `/agent-conversations/${id}/resolve`
    );

    return response.data;

};
