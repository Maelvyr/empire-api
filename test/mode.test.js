const test = require('node:test');
const assert = require('node:assert/strict');
const { resolveMode } = require('../utils/mode');

test('defaults to full mode', () => {
    const mode = resolveMode({});
    assert.equal(mode.mode, 'full');
    assert.equal(mode.dedicated, false);
    assert.equal(mode.zone, null);
    assert.equal(mode.autoRegister, true);
});

test('dedicated mode requires a zone and disables registration', () => {
    const mode = resolveMode({ GGE_MODE: 'dedicated', GGE_ZONE: 'EmpireEx_25' });
    assert.equal(mode.mode, 'dedicated');
    assert.equal(mode.dedicated, true);
    assert.equal(mode.zone, 'EmpireEx_25');
    assert.equal(mode.autoRegister, false);
    assert.throws(() => resolveMode({ GGE_MODE: 'dedicated' }), /requires GGE_ZONE/);
});

test('rejects unknown modes', () => {
    assert.throws(() => resolveMode({ GGE_MODE: 'reduced' }), /full.*dedicated/);
});
