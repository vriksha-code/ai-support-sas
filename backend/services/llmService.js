const {
    generateGroqAnswer
} = require("./groqService");


// Ollama Provider

const generateOllamaAnswer = async (messages) => {

    const baseUrl = process.env.OLLAMA_BASE_URL;

    const model = process.env.LLM_MODEL;

    if (!baseUrl || !model) {

        throw new Error("Ollama configuration is missing");

    }

    const response = await fetch(

        `${baseUrl.replace(/\/$/, "")}/api/chat`,

        {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                model,

                messages,

                stream: false,

                options: {

                    temperature: 0.2,

                    num_predict: 300

                }

            }),

            signal: AbortSignal.timeout(120000)

        }

    );


    if (!response.ok) {

        throw new Error(
            `Ollama request failed: ${response.status}`
        );

    }


    const data = await response.json();

    const answer = data.message?.content?.trim();


    if (!answer) {

        throw new Error("Empty response from Ollama");

    }

    return answer;

};


// Main LLM Service

const generateAnswer = async (messages) => {

    const provider = (

        process.env.LLM_PROVIDER || "ollama"

    ).trim().toLowerCase();


    if (provider === "groq") {

        return await generateGroqAnswer(messages);

    }


    if (provider === "ollama") {

        return await generateOllamaAnswer(messages);

    }


    throw new Error(
        `Unsupported LLM provider: ${provider}`
    );

};


module.exports = {

    generateAnswer

};