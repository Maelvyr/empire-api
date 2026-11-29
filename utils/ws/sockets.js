const { XMLParser } = require('fast-xml-parser');
const { resolveMode } = require('../mode');
const { GgeSocket } = require('./ggeSocket');
const { E4kSocket } = require('./e4kSocket');

async function getGgeSockets(mode) {
    const sockets = {};
    const networksIds = [1, 5, 11, 26, 34, 39, 64, 65, 68];

    for (const networkId of networksIds) {
        const response = await fetch(`https://media.goodgamestudios.com/games-config/network/12/live/${networkId}.xml`, { signal: AbortSignal.timeout(60 * 1000) });
        const data = new XMLParser({ ignoreAttributes: false }).parse(await response.text());
        if (!Array.isArray(data.network.instances.instance)) {
            data.network.instances.instance = [data.network.instances.instance];
        }
        for (const server of data.network.instances.instance) {
            if (server.zone != "EmpireEx_23" && (!mode.dedicated || server.zone === mode.zone)) {
                const username = process.env.GGE_USERNAME || process.env.USERNAME;
                const password = process.env.GGE_PASSWORD || process.env.PASSWORD;
                const socket = new GgeSocket(`wss://${server.server}:443`, server.zone, username, password, networkId, server['@_value'], mode.autoRegister);
                sockets[server.zone] = socket;
            }
        }
    }
    return sockets;
}

async function getE4kSockets(mode) {
    if (mode.dedicated) return {};
    const sockets = {};
    const networksIds = [72, 77];

    for (const networkId of networksIds) {
        const response = await fetch(`https://media.goodgamestudios.com/games-config/network/16/live/${networkId}.xml`, { signal: AbortSignal.timeout(60 * 1000) });
        const data = new XMLParser().parse(await response.text());
        if (!Array.isArray(data.network.instances.instance)) {
            data.network.instances.instance = [data.network.instances.instance];
        }
        for (const server of data.network.instances.instance) {
            const username = process.env.GGE_USERNAME || process.env.USERNAME;
            const password = process.env.GGE_PASSWORD || process.env.PASSWORD;
            const socket = new E4kSocket(`tcp://${server.server}:443`, server.zone, username, password, mode.autoRegister);
            sockets[server.zone] = socket;
        }
    }
    return sockets;
}

async function getSockets(mode = resolveMode()) {
    return { ...await getGgeSockets(mode), ...await getE4kSockets(mode) };
}

function connectSockets(sockets) {
    for (const socket of Object.values(sockets)) {
        socket.connect();
    }
}

function restartSockets(sockets) {
    for (const socket of Object.values(sockets)) {
        socket.restart();
    }
}

// A parked zone (account banned, or no account could be registered) is not down: retrying every 10 min or restarting
// the whole API cannot fix it; the daily restart tries it again.
function isDown(socket) {
    return socket.socket === null && !socket.parked;
}

module.exports = {
    getSockets,
    connectSockets,
    restartSockets,
    isDown
};