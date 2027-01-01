const allowedOrigins = new Set(

    process.env.FRONTEND_ORIGINS

        .split(",")

        .map(origin => new URL(origin.trim()).origin)

);

allowedOrigins.add(
    new URL(process.env.PUBLIC_BASE_URL).origin
);


const corsOptions = {

    origin: (origin, callback) => {

        if (!origin) {

            return callback(null, false);

        }

        return callback(
            null,
            allowedOrigins.has(origin)
        );

    },

    methods: [

        "GET",

        "POST",

        "PUT",

        "PATCH",

        "DELETE",

        "OPTIONS"

    ],

    allowedHeaders: [

        "Content-Type",

        "Authorization"

    ]

};

module.exports = {
    corsOptions,
    allowedOrigins
};