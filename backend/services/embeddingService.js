let extractorPromise = null;

const getExtractor = async () => {

    if (!extractorPromise) {

        extractorPromise = (async () => {

            const { pipeline } = await import(
                "@huggingface/transformers"
            );

            return await pipeline(
                "feature-extraction",
                "Xenova/all-MiniLM-L6-v2"
            );

        })().catch((error) => {
            extractorPromise = null;
            throw error;
        });
    }

    return await extractorPromise;
};

const generateEmbedding = async (text) => {

    if (typeof text !== "string" || !text.trim()) {
        throw new Error("Valid text is required");
    }

    const extractor = await getExtractor();

    const output = await extractor(text, {
        pooling: "mean",
        normalize: true
    });

    return Array.from(output.data);
};

module.exports = {
    generateEmbedding
};