require("dotenv").config();

const mongoose = require("mongoose");

const KnowledgeBase = require("../models/KnowledgeBase");
const KnowledgeChunk = require("../models/KnowledgeChunk");

const { createChunks } = require("../services/chunkService");

const backfillChunks = async () => {

    try {

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected");

        const knowledgeList = await KnowledgeBase.find();

        let totalChunks = 0;

        for (const knowledge of knowledgeList) {

            const existingChunks =
                await KnowledgeChunk.countDocuments({
                    knowledge: knowledge._id
                });

            if (existingChunks > 0) {
                console.log(`Skipped: ${knowledge.title}`);
                continue;
            }

            const chunks = await createChunks(knowledge);

            totalChunks += chunks.length;

            console.log(
                `${knowledge.title}: ${chunks.length} chunks created`
            );
        }

        console.log(`Total new chunks: ${totalChunks}`);

    } catch (error) {

        console.log(error);
        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();
    }
};

backfillChunks();