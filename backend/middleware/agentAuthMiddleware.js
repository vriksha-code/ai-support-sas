const jwt = require("jsonwebtoken");

const Agent = require("../models/Agent");

const Company = require("../models/Company");
const {
    assertCurrentSession
} = require("../services/sessionService");


const agentAuthMiddleware = async (req, res, next) => {

    try {

        const authHeader = req.headers.authorization;

        if (
            !authHeader ||
            !authHeader.startsWith("Bearer ")
        ) {

            return res.status(401).json({
                message: "Agent token is required"
            });

        }


        const token = authHeader.split(" ")[1];


        const decoded = jwt.verify(

            token,

            process.env.AGENT_JWT_SECRET,

            {
                algorithms: ["HS256"]
            }

        );

await assertCurrentSession(decoded, "agent");
        if (decoded.role !== "agent") {

            return res.status(403).json({
                message: "Agent access required"
            });

        }


        const agent = await Agent.findOne({

            _id: decoded.id,

            company: decoded.companyId,

            isActive: true

        });


        if (!agent) {

            return res.status(401).json({
                message: "Agent account is unavailable"
            });

        }


        const companyExists = await Company.exists({
            _id: agent.company
        });

        if (!companyExists) {

            return res.status(401).json({
                message: "Company is unavailable"
            });

        }


        req.agent = agent;

        next();


    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired agent token"
        });

    }

};


module.exports = agentAuthMiddleware;