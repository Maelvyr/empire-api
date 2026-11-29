require('dotenv').config();
require('node:dns').setDefaultResultOrder('ipv4first');

const { getSockets, connectSockets, restartSockets, isDown } = require('./utils/ws/sockets');
const { resolveMode } = require('./utils/mode');

async function main() {
    const mode = resolveMode();
    const sockets = {};
    const app = require('./app')(sockets);
    const port = process.env.PORT ?? 3000;
    const server = app.listen(port, '0.0.0.0', () => {
        console.log(`API running on port ${port} in ${mode.mode} mode`);
    });

    async function refresh() {
        let next;
        try {
            next = await getSockets(mode);
        } catch (error) {
            console.log(`### network config not refreshed: ${error.message} ###`);
            return;
        }
        for (const [zone, socket] of Object.entries(next)) {
            if (!(zone in sockets) || isDown(sockets[zone])) {
                socket.generation = sockets[zone]?.generation ?? 0;
                sockets[zone] = socket;
                socket.connect();
                console.log(`### connecting ${zone} ###`);
            }
        }
        if (Object.keys(sockets).length === 0) {
            console.log('### no sockets configured; retrying in 10 minutes ###');
        }
    }

    await refresh();
    connectSockets(sockets);
    setInterval(refresh, 10 * 60 * 1000);

    setInterval(() => {
        if (Object.values(sockets).some(isDown)) {
            console.log('### a socket is down; restarting process ###');
            process.exit(1);
        }
        restartSockets(sockets);
    }, 24 * 60 * 60 * 1000);

    function shutdown(signal) {
        console.log(`### received ${signal}; shutting down ###`);
        for (const socket of Object.values(sockets)) {
            try {
                socket.disconnect(false);
            } catch (error) {
                // Ignore shutdown errors.
            }
        }
        server.close(() => process.exit(0));
        setTimeout(() => process.exit(0), 5000).unref();
    }

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
