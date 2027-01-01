const validateEnv = () => {

    const requiredVariables = [

        "MONGO_URI",

        "JWT_SECRET",

        "AGENT_JWT_SECRET",

        "VISITOR_JWT_SECRET",

        "PUBLIC_BASE_URL",

        "FRONTEND_ORIGINS"

    ];

    for (const variable of requiredVariables) {

        if (!process.env[variable]?.trim()) {

            throw new Error(
                `Missing environment variable: ${variable}`
            );

        }

    }

    const secrets = [

        process.env.JWT_SECRET,

        process.env.AGENT_JWT_SECRET,

        process.env.VISITOR_JWT_SECRET

    ];

    if (new Set(secrets).size !== secrets.length) {

        throw new Error(
            "Owner, agent and visitor JWT secrets must be different"
        );

    }

    if (process.env.NODE_ENV === "production") {

        for (const secret of secrets) {

            if (Buffer.byteLength(secret, "utf8") < 32) {

                throw new Error(
                    "JWT secrets must be at least 32 bytes"
                );

            }

        }

    }

    const port = Number(process.env.PORT || 5001);

    if (
        !Number.isInteger(port) ||
        port < 1 ||
        port > 65535
    ) {

        throw new Error("Invalid server port");

    }

    console.log("Environment configuration validated");

};

module.exports = validateEnv;