const {
    generateEmbedding
} = require("../services/embeddingService");

const cosineSimilarity = require(
    "../utils/cosineSimilarity"
);

const testSimilarity = async () => {

    try {

        const question =
            "Can I send back my purchased phone?";

        const documents = [
            "Customers can return products within 7 days.",
            "Refunds take 5 to 7 working days.",
            "TechPhone X1 costs 15999 rupees.",
            "The laptop has 16 GB RAM."
        ];

        const questionEmbedding =
            await generateEmbedding(question);

        const results = [];

        for (const document of documents) {

            const documentEmbedding =
                await generateEmbedding(document);

            const score = cosineSimilarity(
                questionEmbedding,
                documentEmbedding
            );

            results.push({
                content: document,
                score: score
            });
        }

        results.sort((a, b) => b.score - a.score);

        console.log("Customer question:", question);

        console.table(results);

        console.log("Best match:", results[0]);

    } catch (error) {
        console.log(error);
    }
};

testSimilarity();