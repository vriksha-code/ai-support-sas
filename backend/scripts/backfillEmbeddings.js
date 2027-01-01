require("dotenv").config();

const mongoose = require("mongoose");

const KnowledgeChunk = require(
    "../models/KnowledgeChunk"
);

const {
    generateEmbedding
} = require("../services/embeddingService");


const backfillEmbeddings = async () => {

    try {

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected");

        const filter = {
            "embedding.0": { $exists: false }
        };

        const total = await KnowledgeChunk.countDocuments(
            filter
        );

        console.log("Chunks without embeddings:", total);

        let completed = 0;

        const cursor = KnowledgeChunk.find(filter).cursor();

        for await (const chunk of cursor) {

            const embedding = await generateEmbedding(
                chunk.content
            );

            chunk.embedding = embedding;

            await chunk.save();

            completed++;

            console.log(
                `Completed: ${completed}/${total}`
            );
        }

        console.log("Embedding backfill completed");

        console.log("Total updated:", completed);

    } catch (error) {

        console.log(error);

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();
    }
};

backfillEmbeddings();