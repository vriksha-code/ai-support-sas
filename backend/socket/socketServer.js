const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

const Agent = require("../models/Agent");
const Conversation = require("../models/Conversation");
const Chatbot = require("../models/Chatbot");
const Company = require("../models/Company");

const {
    attachAccountSocket
} = require("../utils/socketSession");

const {
    assertCurrentSession
} = require("../services/sessionService");

const {
    allowedOrigins
} = require("../config/corsOptions");


let io;


const initializeSocket = (server) => {

    io = new Server(server, {

        cors: {

            origin: Array.from(allowedOrigins),

            methods: ["GET", "POST"]

        },

        allowRequest: (req, callback) => {

            const origin = req.headers.origin;

            callback(

                null,

                !origin || allowedOrigins.has(origin)

            );

        }

    });


    // Authenticate every socket connection

    io.use(async (socket, next) => {

        try {

            const { token, role } = socket.handshake.auth;

            if (!token) {

                return next(new Error("Token required"));

            }


            // AGENT AUTHENTICATION

            if (role === "agent") {

                const decoded = jwt.verify(

                    token,

                    process.env.AGENT_JWT_SECRET,

                    {
                        algorithms: ["HS256"]
                    }

                );


                if (decoded.role !== "agent") {

                    return next(new Error("Invalid role"));

                }


                // Verify token version

                await assertCurrentSession(

                    decoded,

                    "agent"

                );


                // Find active agent

                const agent = await Agent.findOne({

                    _id: decoded.id,

                    company: decoded.companyId,

                    isActive: true

                });


                if (!agent) {

                    return next(new Error("Agent unavailable"));

                }


                // Verify company exists

                if (!await Company.exists({

                    _id: agent.company

                })) {

                    return next(new Error("Company unavailable"));

                }


                // Store authenticated agent details

                socket.data.role = "agent";

                socket.data.agentId = String(agent._id);

                socket.data.expiresAt = decoded.exp * 1000;

                socket.data.decoded = decoded;


                return next();

            }


            // VISITOR AUTHENTICATION

            if (role === "visitor") {

                const decoded = jwt.verify(

                    token,

                    process.env.VISITOR_JWT_SECRET,

                    {
                        algorithms: ["HS256"]
                    }

                );


                if (

                    decoded.role !== "visitor" ||

                    !Number.isInteger(decoded.exp)

                ) {

                    return next(new Error("Invalid visitor session"));

                }


                // Verify conversation ownership

                const conversation =
                    await Conversation.findOne({

                        _id: decoded.conversationId,

                        visitorId: decoded.visitorId,

                        chatbot: decoded.chatbotId

                    });


                if (!conversation) {

                    return next(new Error("Invalid session"));

                }


                // Verify chatbot publishing status

                const chatbot = await Chatbot.findOne({

                    _id: conversation.chatbot,

                    status: "active",

                    isPublic: true

                });


                if (!chatbot || !await Company.exists({

                    _id: chatbot.company

                })) {

                    return next(new Error("Chatbot unavailable"));

                }


                // Store authenticated visitor details

                socket.data.role = "visitor";

                socket.data.conversationId =
                    String(conversation._id);

                socket.data.expiresAt =
                    decoded.exp * 1000;


                return next();

            }


            return next(new Error("Invalid socket role"));


        } catch (error) {

            return next(new Error("Authentication failed"));

        }

    });


    // Handle authenticated socket connections

    io.on("connection", async (socket) => {

        console.log("Socket connected:", socket.id);


        socket.once("disconnect", () => {

            console.log(

                "Socket disconnected:",

                socket.id

            );

        });


        try {

            // AGENT CONNECTION

            if (socket.data.role === "agent") {


                // Register revocable agent session

                await attachAccountSocket(

                    socket,

                    socket.data.decoded,

                    "agent"

                );


                if (!socket.connected) return;


                // Join agent notification room

                await socket.join(

                    `agent:${socket.data.agentId}`

                );


                console.log(

                    "Agent joined:",

                    socket.data.agentId

                );

            }


            // VISITOR CONNECTION

            if (socket.data.role === "visitor") {


                // Check remaining token lifetime

                const remainingTime =

                    socket.data.expiresAt - Date.now();


                if (remainingTime <= 0) {

                    return socket.disconnect(true);

                }


                // Disconnect visitor when JWT expires

                const expiryTimer = setTimeout(() => {

                    socket.disconnect(true);

                }, Math.min(remainingTime, 2147483647));


                socket.once("disconnect", () => {

                    clearTimeout(expiryTimer);

                });


                // Join visitor conversation room

                await socket.join(

                    `conversation:${socket.data.conversationId}`

                );


                console.log(

                    "Visitor joined:",

                    socket.data.conversationId

                );

            }


        } catch (error) {

            console.error(

                "Socket session error:",

                error.message

            );

            socket.disconnect(true);

        }

    });


    return io;

};


// Get existing Socket.IO instance

const getIO = () => {

    return io;

};


module.exports = {

    initializeSocket,

    getIO

};