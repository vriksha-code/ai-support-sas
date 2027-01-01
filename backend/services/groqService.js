const generateGroqAnswer = async (messages) => {

    const apiKey = process.env.GROQ_API_KEY;

    const model = process.env.GROQ_MODEL;

    if (!apiKey) {
        throw new Error("Groq API key is missing");
    }

    if (!model) {
        throw new Error("Groq model is missing");
    }

    const response = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`
            },

            body: JSON.stringify({

                model,

                messages,

                temperature: 0.2,

                max_completion_tokens: 2048,

                stream: false

            }),

            signal: AbortSignal.timeout(60000)
        }
    );

    if (!response.ok) {

        throw new Error(
            `Groq API request failed: ${response.status}`
        );

    }

    const data = await response.json();

    const answer = data.choices?.[0]?.message?.content?.trim();

    if (!answer) {
        throw new Error("Empty response from Groq");
    }

    return answer;

};

module.exports = {
    generateGroqAnswer
};