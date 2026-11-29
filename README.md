# empire-api

HTTP bridge for Goodgame Empire over the game WebSocket. It exposes the game commands as HTTP endpoints and keeps the session alive. No browser or GUI is required.

## Modes

- **full** (default): all servers, all commands, normal account generation and registration.
- **dedicated**: one server, one account, all commands, automatic registration disabled.

Full is the normal upstream behaviour. Dedicated is opt-in for a single-account deployment:

```env
GGE_MODE=dedicated
GGE_ZONE=EmpireEx_25
GGE_USERNAME=your-account
GGE_PASSWORD=your-password
```

In dedicated mode `GGE_ZONE` is required. It does not restrict commands.

`GGE_MODE` is read at startup; restart the process after changing it.

## Configuration

```env
GGE_MODE=full
GGE_ZONE=
GGE_USERNAME=your-account
GGE_PASSWORD=your-password
API_PATH_SECRET=long-random-secret
API_KEY=optional-second-factor
GGE_RESPONSE_TIMEOUT_MS=10000
PORT=3000
```

In **full** mode `GGE_ZONE` is optional and ignored: the bridge connects to all GGE servers, as upstream does. In **dedicated** mode it selects the only server.

`API_PATH_SECRET` and `API_KEY` are optional; if both are empty the API is open. Use them whenever the API is reachable by others.

## Endpoints

```text
GET  /<secret>/<zone>/<command>/<headers>
POST /<secret>/<zone>/<command>
POST /<secret>/<zone>/raw
GET  /status
GET  /ready
```

`<headers>` is a JSON object without the outer braces; `null` means `{}`. `X-API-Key` can be used instead of the secret path. The bridge does not restrict commands.

## Run

```sh
npm install
npm start
```

## Tests

```sh
npm test
```

The test suite uses a fake game server; it does not contact Goodgame.
