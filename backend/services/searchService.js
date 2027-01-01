const KnowledgeChunk = require("../models/KnowledgeChunk");

const {
    generateEmbedding
} = require("./embeddingService");

const {
    runHybridSearch
} = require("./hybridRankingService");


const semanticSearch = async (

    chatbotId,

    question,

    topK = 5,

    options = {}

) => {

    // Step 1: Read relevance threshold

    const threshold = Number(
        process.env.SIMILARITY_THRESHOLD ?? "0.40"
    );


    // Step 2: Validate threshold

    if (
        !Number.isFinite(threshold) ||
        threshold < 0 ||
        threshold > 1
    ) {

        throw new Error("Invalid similarity threshold");

    }


    // Step 3: Fetch chatbot-specific knowledge chunks

    const chunks = await KnowledgeChunk.find({

        chatbot: chatbotId,

        embedding: { $size: 384 }

    }).lean();


    // Step 4: Execute hybrid search

    const result = await runHybridSearch({

        chunks,

        question,

        rewrittenQuestion: options.rewrittenQuestion,

        getEmbedding: generateEmbedding,

        threshold,

        topK,

        includeDiagnostics: options.includeDiagnostics === true

    });


    // Step 5: Preserve existing response compatibility

    return {

        ...result,

        bestScore: chunks.length > 0
            ? result.bestScore
            : null

    };

};


module.exports = {

    semanticSearch

};