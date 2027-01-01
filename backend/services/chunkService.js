const KnowledgeChunk = require("../models/KnowledgeChunk");

const chunkText = require("../utils/textChunker");

const {
    generateEmbedding
} = require("./embeddingService");


const createChunks = async (knowledge) => {

    const chunks = chunkText(knowledge.content);

    const documents = [];

    for (let i = 0; i < chunks.length; i++) {

        const embedding = await generateEmbedding(
            chunks[i]
        );

        documents.push({
            knowledge: knowledge._id,
            chatbot: knowledge.chatbot,
            content: chunks[i],
            chunkIndex: i,
            embedding: embedding
        });
    }

    if (documents.length === 0) {
        return [];
    }

    return await KnowledgeChunk.insertMany(documents);
};


const deleteChunks = async (knowledgeId) => {

    return await KnowledgeChunk.deleteMany({
        knowledge: knowledgeId
    });
};


const updateChunks = async (knowledge) => {

    await deleteChunks(knowledge._id);

    return await createChunks(knowledge);
};


module.exports = {
    createChunks,
    deleteChunks,
    updateChunks
};