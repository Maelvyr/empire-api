const MODES = new Set(['full', 'dedicated']);

function resolveMode(env = process.env) {
    const mode = String(env.GGE_MODE || 'full').trim().toLowerCase();
    if (!MODES.has(mode)) {
        throw new Error(`GGE_MODE must be "full" or "dedicated", got "${mode}"`);
    }
    const zone = String(env.GGE_ZONE || '').trim();
    if (mode === 'dedicated' && !zone) {
        throw new Error('GGE_MODE=dedicated requires GGE_ZONE');
    }
    return {
        mode,
        dedicated: mode === 'dedicated',
        zone: mode === 'dedicated' ? zone : null,
        autoRegister: mode !== 'dedicated',
    };
}

module.exports = { resolveMode };
