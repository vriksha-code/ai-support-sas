
const chatbotId = new URLSearchParams(
    window.location.search
).get("chatbotId");

const messagesBox = document.getElementById("messages");
const statusText = document.getElementById("status");
const input = document.getElementById("message-input");
const form = document.getElementById("chat-form");
const sendBtn = document.getElementById("send-btn");
const humanBtn = document.getElementById("human-btn");
const newBtn = document.getElementById("new-btn");

let token = null;
let socket = null;
let conversationStatus = "active";
let config = null;
let busy = false;
let ready = false;

const seenMessages = new Set();

const storageKey = `visitor_session_${chatbotId}`;


// Display messages safely

function addMessage(role, content, id) {

    if (id && seenMessages.has(String(id))) return;

    if (id) seenMessages.add(String(id));

    const div = document.createElement("div");

    const safeRoles = ["user", "assistant", "agent", "system"];

    div.className = `message ${
        safeRoles.includes(role) ? role : "system"
    }`;

    div.textContent = content;

    if (role !== "system") {

        const time = document.createElement("span");

        time.className = "message-time";

        time.textContent = new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });

        div.appendChild(time);

    }

    messagesBox.appendChild(div);

    messagesBox.scrollTop = messagesBox.scrollHeight;

}

let typingBubble = null;

function showTyping() {

    if (typingBubble) return;

    typingBubble = document.createElement("div");

    typingBubble.className = "message assistant typing";

    typingBubble.setAttribute("aria-label", "Assistant is typing");

    typingBubble.innerHTML =
        "<span></span><span></span><span></span>";

    messagesBox.appendChild(typingBubble);

    messagesBox.scrollTop = messagesBox.scrollHeight;

}

function hideTyping() {

    typingBubble?.remove();

    typingBubble = null;

}


// API helper

async function api(url, method = "GET", body) {

    const headers = {
        "Content-Type": "application/json"
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
    });

    const data = await response.json();

    if (!response.ok) {

        const error = new Error(
            data.message || "Request failed"
        );

        error.status = response.status;

        throw error;

    }

    return data;

}


// Update interface controls

function updateControls() {

    const disabled = !ready ||
        busy ||
        conversationStatus === "closed";

    input.disabled = disabled;
    sendBtn.disabled = disabled;

    humanBtn.disabled = disabled ||
        conversationStatus !== "active";

    newBtn.disabled = busy || !config;

}


function updateStatus(status) {

    conversationStatus = status;

    const labels = {
        active: "AI assistant online",
        waiting_for_agent: "Waiting for human support",
        assigned: "Human agent connected",
        closed: "Conversation closed"
    };

    statusText.textContent = labels[status] || status;

    updateControls();

}


// Restore messages from MongoDB

async function loadHistory() {

    const data = await api("/api/visitor/messages");

    messagesBox.replaceChildren();

    seenMessages.clear();

    if (!data.messages.length) {

        addMessage(
            "assistant",
            config.widgetConfig?.welcomeMessage ||
            "Hello! How can I help you?"
        );

    }

    for (const message of data.messages) {

        addMessage(
            message.role,
            message.content,
            message._id
        );

    }

    updateStatus(data.status);

}


// Create anonymous customer session

async function createSession() {

    token = null;

    const data = await api(
        "/api/visitor/session",
        "POST",
        { chatbotId }
    );

    token = data.token;

    try {
        sessionStorage.setItem(storageKey, token);
    } catch {
        // Continue without session persistence.
    }

}


// Socket.IO connection

function connectSocket() {

    if (socket) socket.disconnect();

    socket = io(window.location.origin, {

        auth: {
            role: "visitor",
            token
        }

    });

    socket.on("connect", async () => {

        try {
            await loadHistory();
        } catch (error) {
            statusText.textContent = error.message;
        }

    });

    socket.on("message:new", ({ message }) => {

        addMessage(
            message.role,
            message.content,
            message._id
        );

    });

    socket.on("conversation:assigned", () => {

        updateStatus("assigned");

        addMessage(
            "system",
            "A human support agent has joined."
        );

    });

    socket.on("conversation:escalated", () => {

        updateStatus("waiting_for_agent");

    });

    socket.on("conversation:closed", () => {

        updateStatus("closed");

        addMessage(
            "system",
            "This conversation has ended."
        );

    });

    socket.on("connect_error", () => {

        statusText.textContent =
            "Live connection unavailable";

    });

    socket.on("disconnect", () => {

        statusText.textContent =
            "Live connection disconnected";

    });

}


// Initialize widget

async function initialize(forceNew = false) {

    ready = false;
    busy = true;

    updateControls();

    try {

        if (socket) socket.disconnect();

        config = await api(
            `/api/widgets/${chatbotId}/public-config`
        );

        document.getElementById("chatbot-name")
            .textContent = config.name;

        document.documentElement.style.setProperty(
            "--primary",
            config.widgetConfig?.primaryColor || "#2563eb"
        );

        token = null;

        if (!forceNew) {

            try {
                token = sessionStorage.getItem(storageKey);
            } catch {
                // Storage may be unavailable in an iframe.
            }

        }

        if (token) {

            try {

                await loadHistory();

            } catch (error) {

                if (error.status !== 401) throw error;

                await createSession();

                await loadHistory();

            }

        } else {

            await createSession();

            await loadHistory();

        }

        ready = true;

        connectSocket();

    } catch (error) {

        statusText.textContent = error.message;

    } finally {

        busy = false;

        updateControls();

    }

}


// Send customer message

form.addEventListener("submit", async (event) => {

    event.preventDefault();

    const question = input.value.trim();

    if (
        !question ||
        busy ||
        !ready ||
        conversationStatus === "closed"
    ) return;

    busy = true;

    input.value = "";

    showTyping();

    updateControls();

    try {

        await api(
            "/api/visitor/messages",
            "POST",
            { question }
        );

        // Fetch saved history even if a socket event was missed.

        await loadHistory();

    } catch (error) {

        hideTyping();

        addMessage("system", error.message);

    } finally {

        hideTyping();

        busy = false;

        updateControls();

        input.focus();

    }

});


// Request human support

humanBtn.addEventListener("click", async () => {

    if (busy || conversationStatus !== "active") return;

    busy = true;

    updateControls();

    try {

        const result = await api(
            "/api/visitor/escalate",
            "POST"
        );

        updateStatus(result.status);

    } catch (error) {

        addMessage("system", error.message);

    } finally {

        busy = false;

        updateControls();

    }

});


// Start a new conversation

newBtn.addEventListener("click", () => {

    if (
        conversationStatus !== "closed" &&
        !window.confirm(
            "Start a new chat? Your previous conversation will remain open."
        )
    ) return;

    initialize(true);

});


initialize();
