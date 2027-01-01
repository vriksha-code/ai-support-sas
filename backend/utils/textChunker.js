const chunkText = (
    text,
    chunkSize = 200,
    overlap = 30
) => {

    if (
        !Number.isInteger(chunkSize) ||
        !Number.isInteger(overlap) ||
        chunkSize <= 0 ||
        overlap < 0 ||
        overlap >= chunkSize
    ) {
        throw new Error("Invalid chunk settings");
    }

    if (!text || !text.trim()) {
        return [];
    }

    const words = text.trim().split(/\s+/);

    const chunks = [];

    const step = chunkSize - overlap;

    for (let i = 0; i < words.length; i += step) {

        const chunk = words
            .slice(i, i + chunkSize)
            .join(" ");

        chunks.push(chunk);

        if (i + chunkSize >= words.length) {
            break;
        }
    }

    return chunks;
};

module.exports = chunkText;