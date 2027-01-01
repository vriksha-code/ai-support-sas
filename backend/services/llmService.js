const generateAnswer = async (messages) => {

    const baseUrl = process.env.OLLAMA_BASE_URL;

    const model = process.env.LLM_MODEL;

    const response = await fetch(
        `${baseUrl}/api/chat`,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                model: model,
                messages: messages,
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
            `LLM request failed: ${response.status}`
        );
    }

    const data = await response.json();

    const answer = data.message?.content?.trim();

    if (!answer) {
        throw new Error("Empty response from LLM");
    }

    return answer;
};

module.exports = {
    generateAnswer
};