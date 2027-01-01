const { rateLimit } = require("express-rate-limit");


const createLimiter = (windowMs, limit, message) => {

    return rateLimit({

        windowMs,

        limit,

        standardHeaders: "draft-7",

        legacyHeaders: false,

        skip: req => req.method === "OPTIONS",

        message: {
            message
        }

    });

};


const apiLimiter = createLimiter(

    60 * 1000,

    300,

    "Too many API requests. Please try again later."

);


const authLimiter = createLimiter(

    15 * 60 * 1000,

    10,

    "Too many authentication requests. Try again in 15 minutes."

);


const passwordLimiter = createLimiter(

    15 * 60 * 1000,

    10,

    "Too many password change requests."

);


const chatLimiter = createLimiter(

    60 * 1000,

    30,

    "Too many chat requests. Please wait."

);


const uploadLimiter = createLimiter(

    10 * 60 * 1000,

    10,

    "Upload limit reached. Please wait."

);


module.exports = {

    apiLimiter,

    authLimiter,

    passwordLimiter,

    chatLimiter,

    uploadLimiter

};