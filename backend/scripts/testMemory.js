require("dotenv").config();

const {
    rewriteQuestion
} = require("../services/memoryService");


const testMemory = async () => {

    try {

        const history = [

            {
                role: "user",
                content: "What is the price of TechPhone X1?"
            },

            {
                role: "assistant",
                content: "TechPhone X1 costs Rs. 15999."
            }

        ];

        const question = "What is its warranty?";

        const rewrittenQuestion =
            await rewriteQuestion(question, history);

        console.log("Original:", question);

        console.log("Rewritten:", rewrittenQuestion);

    } catch (error) {

        console.log(error);

        process.exitCode = 1;
    }
};


testMemory();