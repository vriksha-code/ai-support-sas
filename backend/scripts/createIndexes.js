const path = require("path");

require("dotenv").config({

    path: path.join(__dirname, "../.env")

});

const mongoose = require("mongoose");

const models = [

    require("../models/Users"),

    require("../models/Company"),

    require("../models/Chatbot"),

    require("../models/Conversation"),

    require("../models/Message"),

    require("../models/Agent"),

    require("../models/KnowledgeChunk")

];

// Add your actual knowledge model here too.

const run = async () => {

    try {

        await mongoose.connect(process.env.MONGO_URI);

        for (const Model of models) {

            await Model.createIndexes();

            console.log(
                `Indexes created: ${Model.modelName}`
            );

        }

        console.log("Index creation completed");

    } catch (error) {

        console.error(
            "Index creation failed:",
            error.message
        );

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();

    }

};

run();