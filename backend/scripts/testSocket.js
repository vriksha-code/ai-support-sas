
const { io } = require("socket.io-client");

const role = process.argv[2];

const token = process.env.SOCKET_TEST_TOKEN;

if (!token || !["agent", "visitor"].includes(role)) {

    console.log(
        "Provide agent or visitor role and SOCKET_TEST_TOKEN"
    );

    process.exit(1);

}

const socket = io("http://localhost:5001", {

    auth: {

        role,

        token

    }

});


socket.on("connect", () => {

    console.log("Connected successfully");

    console.log("Socket ID:", socket.id);

    console.log("Role:", role);

});


socket.on("connect_error", (error) => {

    console.log(
        "Connection failed:",
        error.message
    );

});


socket.on("message:new", (data) => {

    console.log("\nNEW MESSAGE:");

    console.log(data);

});


socket.on("conversation:assigned", (data) => {

    console.log("\nNEW CONVERSATION ASSIGNED:");

    console.log(data);

});


socket.on("conversation:escalated", (data) => {

    console.log("\nCONVERSATION ESCALATED:");

    console.log(data);

});


socket.on("conversation:closed", (data) => {

    console.log("\nCONVERSATION CLOSED:");

    console.log(data);

});


socket.on("disconnect", (reason) => {

    console.log("Disconnected:", reason);

});
