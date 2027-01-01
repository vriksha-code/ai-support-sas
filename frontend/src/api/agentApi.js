
import api from "./axios";

export const getAgents = async (companyId, signal) => {

    const response = await api.get(
        `/agents/company/${companyId}`,
        { signal }
    );

    const agents = Array.isArray(response.data)
        ? response.data
        : response.data.agents;

    if (!Array.isArray(agents)) {
        throw new Error("Invalid agent response");
    }

    return agents;

};


export const createAgent = async (data) => {

    const response = await api.post(
        "/agents",
        data
    );

    return response.data;

};


export const updateAgent = async (id, data) => {

    const response = await api.put(
        `/agents/${id}`,
        data
    );

    return response.data;

};


export const deactivateAgent = async (id) => {

    const response = await api.patch(
        `/agents/${id}/deactivate`
    );

    return response.data;

};
export const activateAgent = async (agentId) => {

    const response = await api.patch(
        `/agents/${agentId}/activate`
    );

    return response.data;

};