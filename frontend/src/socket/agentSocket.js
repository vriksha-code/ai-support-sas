import { io } from "socket.io-client";

export function createAgentSocket() {

    const token = localStorage.getItem("agentToken");

    if (!token) {
        throw new Error("Agent token not found");
    }

    const socket = io(
        import.meta.env.VITE_SOCKET_URL,
        {
            auth: {
                role: "agent",
                token
            },
            autoConnect: false,
            reconnection: true,
            reconnectionAttempts: 10
        }
    );

    return socket;
}