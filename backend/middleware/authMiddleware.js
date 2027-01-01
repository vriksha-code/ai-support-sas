const jwt = require("jsonwebtoken");

const {

    assertCurrentSession

} = require("../services/sessionService");


const authMiddleware = async (req, res, next) => {

    try {

        const authorization =
            req.headers.authorization || "";

        const match =
            authorization.match(/^Bearer\s+(\S+)$/i);

        if (!match) {

            return res.status(401).json({

                message: "Authentication token required"

            });

        }

        const token = match[1];

        const decoded = jwt.verify(

            token,

            process.env.JWT_SECRET,

            {

                algorithms: ["HS256"]

            }

        );

        await assertCurrentSession(decoded, "owner");

        req.user = decoded;

        next();

    } catch {

        return res.status(401).json({

            message: "Invalid or expired session. Please log in again"

        });

    }

};

module.exports = authMiddleware;