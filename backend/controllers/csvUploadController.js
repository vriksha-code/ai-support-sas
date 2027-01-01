const uploadCSV = async (req, res) => {
    try {
        const { chatbotId } = req.body;

        if (!chatbotId || !req.file) {
            return res.status(400).json({
                message: "Chatbot ID and CSV file are required"
            });
        }

        if (!mongoose.isValidObjectId(chatbotId)) {
            return res.status(400).json({
                message: "Invalid chatbot ID"
            });
        }

        const isOwner = await verifyOwnership(
            chatbotId,
            req.user.id
        );

        if (!isOwner) {
            return res.status(404).json({
                message: "Chatbot not found"
            });
        }

        const products = [];

        const stream = Readable.from([req.file.buffer])
            .pipe(csv({
                strict: true,
                mapHeaders: ({ header }) =>
                    header.replace(/^\uFEFF/, "").trim().toLowerCase()
            }));

        for await (const row of stream) {

            if (!row.name || !row.name.trim()) {
                return res.status(400).json({
                    message: "Every product must have a name"
                });
            }

            products.push({
                chatbot: chatbotId,
                title: row.name.trim(),
                content: Object.entries(row)
                    .map(([key, value]) => `${key}: ${value}`)
                    .join(", "),
                sourceType: "csv"
            });
        }

        if (products.length === 0) {
            return res.status(400).json({
                message: "CSV file is empty"
            });
        }

        const knowledge = await KnowledgeBase.insertMany(
            products
        );

        res.status(201).json({
            message: "CSV uploaded successfully",
            totalProducts: knowledge.length
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Error processing CSV"
        });
    }
};