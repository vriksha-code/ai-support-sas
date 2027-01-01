const {
    generateEmbedding
} = require("../services/embeddingService");

const testEmbedding = async () => {

    try {

        const text =
            "Customers can return products within 7 days.";

        const embedding = await generateEmbedding(text);

        console.log("Original text:", text);

        console.log(
            "Vector dimensions:",
            embedding.length
        );

        console.log(
            "First 10 values:",
            embedding.slice(0, 10)
        );

    } catch (error) {
        console.log(error);
    }
};

testEmbedding();