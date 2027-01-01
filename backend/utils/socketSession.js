const {

    assertCurrentSession

} = require("../services/sessionService");


const attachAccountSocket = async (

    socket,

    decoded,

    role

) => {

    try {

        const session = await assertCurrentSession(
            decoded,
            role
        );

        if (socket.data.accountSession) {

            throw new Error("Socket already authenticated");

        }

        socket.data.accountSession = session;

        const room =
            `session:${role}:${session.id}`;

        await socket.join(room);

        // Recheck after joining the room.

        await assertCurrentSession(decoded, role);

        const timer = setTimeout(() => {

            socket.disconnect(true);

        }, Math.min(

            Math.max(0, session.expiresAt - Date.now()),

            2147483647

        ));

        socket.once("disconnect", () => {

            clearTimeout(timer);

        });

        socket.use(async (packet, next) => {

            try {

                await assertCurrentSession(decoded, role);

                next();

            } catch {

                socket.disconnect(true);

                next(new Error("Session expired"));

            }

        });

    } catch (error) {

        socket.disconnect(true);

        throw error;

    }

};


const revokeAccountSockets = (role, accountId) => {

    try {

        const { getIO } = require("../socket/socketServer");

        const io = getIO();

        if (io) {

            io.in(
                `session:${role}:${accountId}`
            ).disconnectSockets(true);

        }

    } catch {

        console.error("Socket session revocation failed");

    }

};


module.exports = {

    attachAccountSocket,

    revokeAccountSockets

};