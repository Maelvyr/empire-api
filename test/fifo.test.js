const test = require('node:test');
const assert = require('node:assert/strict');
const { BaseSocket } = require('../utils/ws/baseSocket');

class TestSocket extends BaseSocket {
    _send() {}
    close() {}
}

test('resolves a gaa response that does not echo the request headers', async () => {
    const socket = new TestSocket('EmpireEx_25');
    const pending = socket.waitForJsonResponse('gaa', { KID: 1, AX1: 468, AY1: 624 }, 250);

    socket._processResponse({
        type: 'json',
        payload: { command: 'gaa', status: 0, data: { VI: [] } },
    });

    const response = await pending;
    assert.equal(response.payload.command, 'gaa');
});
