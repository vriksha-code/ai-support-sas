const greetings = new Set([

    "hi",

    "hii",

    "hiii",

    "hello",

    "hey",

    "good morning",

    "good afternoon",

    "good evening",

    "namaste",

    "hola"

]);


const acknowledgements = new Set([

    "thanks",

    "thank you",

    "thanks a lot",

    "thank you very much"

]);


const getQuickReply = (question) => {

    if (typeof question !== "string") {

        return null;

    }

    const normalized = question

        .normalize("NFKC")

        .toLowerCase()

        .trim()

        .replace(/[.!?]+$/g, "")

        .replace(/\s+/g, " ")

        .trim();


    if (greetings.has(normalized)) {

        return {

            answer:
                "Hello! How can I help you today?",

            intent: "greeting",

            shouldEscalate: false

        };

    }


    if (acknowledgements.has(normalized)) {

        return {

            answer:
                "You're welcome! Let me know if you need anything else.",

            intent: "acknowledgement",

            shouldEscalate: false

        };

    }


    return null;

};


module.exports = {
    getQuickReply
};