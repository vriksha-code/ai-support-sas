
import api from "./axios";


// Get all knowledge for selected chatbot

export const getKnowledge = async (chatbotId, signal) => {

    const response = await api.get(
        `/knowledge/chatbot/${chatbotId}`,
        { signal }
    );

    const data = response.data;

    const records = Array.isArray(data)
        ? data
        : data.knowledge || data.knowledgeBase || data.records;

    if (!Array.isArray(records)) {

        throw new Error("Invalid knowledge response");

    }

    return records;

};


// Get single knowledge record

export const getKnowledgeById = async (id) => {

    const response = await api.get(`/knowledge/${id}`);

    return response.data;

};


// Create manual knowledge

export const createKnowledge = async (data) => {

    const response = await api.post(
        "/knowledge",
        data
    );

    return response.data;

};


// Update knowledge

export const updateKnowledge = async (id, data) => {

    const response = await api.put(
        `/knowledge/${id}`,
        data
    );

    return response.data;

};


// Delete knowledge

export const deleteKnowledge = async (id) => {

    const response = await api.delete(
        `/knowledge/${id}`
    );

    return response.data;

};


// Upload PDF or CSV

const uploadFile = async (
    type,
    chatbotId,
    file,
    onProgress
) => {

    const formData = new FormData();

    formData.append("chatbotId", chatbotId);

    formData.append("file", file);

    const response = await api.post(

        `/knowledge/upload/${type}`,

        formData,

        {

            headers: {
                "Content-Type": "multipart/form-data"
            },

            onUploadProgress: (event) => {

                if (event.total && onProgress) {

                    const percentage = Math.round(
                        (event.loaded * 100) / event.total
                    );

                    onProgress(percentage);

                }

            }

        }

    );

    return response.data;

};


// Upload PDF

export const uploadPDF = (
    chatbotId,
    file,
    onProgress
) => {

    return uploadFile(
        "pdf",
        chatbotId,
        file,
        onProgress
    );

};


// Upload CSV

export const uploadCSV = (
    chatbotId,
    file,
    onProgress
) => {

    return uploadFile(
        "csv",
        chatbotId,
        file,
        onProgress
    );

};
