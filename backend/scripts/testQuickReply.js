const {

    getQuickReply

} = require("../services/quickReplyService");


const questions = [

    "Hi",

    "Hii!",

    "Hello",

    "Thank you",

    "What is the return policy?",

    "Hi, how do I return my phone?",

    "I want to talk to a human"

];


for (const question of questions) {

    const result = getQuickReply(question);

    console.log({

        question,

        result: result || "Continue normal RAG flow"

    });

}