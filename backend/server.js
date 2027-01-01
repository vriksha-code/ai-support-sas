const path = require("path");
const dotenv = require("dotenv");

// Load environment variables
dotenv.config({
    path: path.join(__dirname, ".env")
});

// Validate environment variables
const validateEnv = require("./config/validateEnv");
validateEnv();

// Import packages
const express = require("express");
const cors = require("cors");
const http = require("http");
const mongoose = require("mongoose");

// Import Socket.IO
const { initializeSocket } = require("./socket/socketServer");

// Import middleware
const securityHeaders = require("./middleware/securityHeaders");
const widgetDomainMiddleware = require("./middleware/widgetDomainMiddleware");

// Import controllers
const { getPublicConfig } = require("./controllers/widgetController");

// Import routes
const authRoutes = require("./routes/authRoutes");
const companyRoutes = require("./routes/companyRoutes");
const chatbotRoutes = require("./routes/chatbotRoutes");
const knowledgeBaseRoutes = require("./routes/knowledgeBaseRoutes");
const searchRoutes = require("./routes/searchRoutes");
const chatRoutes = require("./routes/chatRoutes");
const conversationRoutes = require("./routes/conversationRoutes");
const agentRoutes = require("./routes/agentRoutes");
const agentAuthRoutes = require("./routes/agentAuthRoutes");
const escalationRoutes = require("./routes/escalationRoutes");
const agentConversationRoutes = require("./routes/agentConversationRoutes");
const visitorRoutes = require("./routes/visitorRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const widgetRoutes = require("./routes/widgetRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const agentSettingsRoutes = require("./routes/agentSettingsRoutes");
const {

    apiLimiter,

    authLimiter,

    passwordLimiter,

    chatLimiter

} = require("./middleware/rateLimitMiddleware");

// Initialize Express
const app = express();

// Security middleware
app.disable("x-powered-by");
app.use(securityHeaders);

// Public widget CORS
app.get(
    "/api/widgets/:id/public-config",
    cors({ origin: "*" }),
    getPublicConfig
);

// Frontend CORS
const { corsOptions } = require("./config/corsOptions");

app.use(cors(corsOptions));

// Body parser
app.use("/api", apiLimiter);

app.use("/api/login", authLimiter);

app.use("/api/register", authLimiter);

app.use("/api/agent-auth/login", authLimiter);

app.use("/api/settings/password", passwordLimiter);

app.use("/api/agent-settings/password", passwordLimiter);

app.use("/api/settings/profile", (req, res, next) => {

    if (req.method === "PATCH") {

        return passwordLimiter(req, res, next);

    }

    next();

});

app.use("/api/agent-settings/profile", (req, res, next) => {

    if (req.method === "PATCH") {

        return passwordLimiter(req, res, next);

    }

    next();

});

app.use("/api/chat", chatLimiter);

app.use(express.json({
    limit: "256kb"
}));

// Protected widget iframe
app.get(

    "/chat.html",

    widgetDomainMiddleware,

    (req, res) => {

        res.setHeader("Cache-Control", "no-store");

        res.sendFile(

            path.join(
                __dirname,
                "private",
                "widget",
                "chat.html"
            )

        );

    }

);

// Static files
app.use(
    express.static(path.join(__dirname, "public"))
);

// Home route
app.get("/", (req, res) => {
    res.send("AI Customer Support SaaS");
});

app.get("/health", (req, res) => {

    const connected =
        mongoose.connection.readyState === 1;

    return res.status(connected ? 200 : 503).json({

        status: connected ? "healthy" : "unavailable",

        database: connected ? "connected" : "disconnected"

    });

});
// API routes
app.use("/api", authRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/chatbots", chatbotRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/knowledge", knowledgeBaseRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/agents", agentRoutes);
app.use("/api/agent-auth", agentAuthRoutes);
app.use("/api/escalations", escalationRoutes);
app.use("/api/agent-conversations", agentConversationRoutes);
app.use("/api/visitor", visitorRoutes);
app.use("/api/widgets", widgetRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/agent-settings", agentSettingsRoutes);
app.use((error, req, res, next) => {

    if (res.headersSent) {

        return next(error);

    }

    if (

        error.code === "LIMIT_FILE_SIZE" ||

        error.type === "entity.too.large"

    ) {

        return res.status(413).json({

            message: "File or request is too large"

        });

    }

    if (error.name === "MulterError") {

        return res.status(400).json({

            message: "Invalid upload request"

        });

    }

    if (error.status === 415) {

        return res.status(415).json({

            message: error.message

        });

    }

    if (error.type === "entity.parse.failed") {

        return res.status(400).json({

            message: "Invalid JSON request"

        });

    }

    console.error("Application error:", error.name);

    return res.status(500).json({

        message: "Internal server error"

    });

});

// HTTP server
const PORT = Number(process.env.PORT) || 5001;

const server = http.createServer(app);

// Initialize Socket.IO
initializeSocket(server);

// Connect MongoDB and start server
mongoose.connect(process.env.MONGO_URI)
    .then(() => {

        console.log("MongoDB Connected");

        server.listen(PORT, () => {

            console.log(`Server running on port ${PORT}`);

            console.log("Socket.IO initialized");

        });

    })
    .catch((error) => {

        console.error("MongoDB connection failed:", error);

        process.exit(1);

    });