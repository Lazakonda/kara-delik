# Optional personal backend

GitHub Pages remains static; this service is separate and off by default. Deploy it only to an OS account you control with a trusted HTTPS reverse proxy. No live service, private snapshots, account information, broker passwords, order routing, or credentials are part of this repository. Core service uses Node.js 24+ and the standard library.

## Configuration

Run one instance under a dedicated OS user. Pre-create a private runtime directory that user owns (mode 0700), **outside the repository**, on a local filesystem. Keep logs, proxy access, owner token, feed writer token, and any push key material out of the repository. Do not record request bodies or `Authorization` headers in the proxy. Use a different random token for each role (for example 64 hexadecimal characters generated from 32 random bytes); pass them only through server process environment or the local writer configuration, not through a public URL or site bundle.

| Environment variable | Purpose |
| --- | --- |
| `ADAM_OWNER_TOKEN` | Read/write private Watch snapshots; read fresh broker candles; manage a push subscription if configured |
| `ADAM_FEED_WRITER_TOKEN` | Post validated broker candles only |
| `ADAM_ORIGIN` | Exact HTTPS **origin** of the app, such as `https://yourname.github.io`, without a path or trailing slash |
| `ADAM_RUNTIME_DIR` | Absolute private state directory outside the repo |
| `ADAM_XAU_BROKER_SYMBOL` / `ADAM_XCU_BROKER_SYMBOL` | Exact terminal symbol strings for gold and copper; broker-specific suffixes are supported |
| `ADAM_HOST` / `ADAM_PORT` | Optional loopback bind, default `127.0.0.1:8787`; only loopback listening is accepted |

Start the core without push using `node services/personal/server.mjs`. A separate optional composition can inject the push controller and use the trusted in-process `readWatch()` method. The core never contacts a push provider itself. Restrict network exposure at the proxy or firewall; the loopback HTTP endpoint is not itself an HTTPS endpoint. Tests run with `node --test services/personal/server.test.mjs` from the repo root.

## Endpoints

Send `Authorization: Bearer <token>`. Body-taking routes use `application/json`. Approved-site cross-origin browser requests are allowed; cookie/credential-based auth is not used. Preflight does not read or write private data.

- **Owner `GET /api/v1/watch`** returns `{revision,items}`; initially revision 0 and no items. **Owner `PUT /api/v1/watch`** takes the same shape. A stale revision returns 409 without changing data; fetch, review changes, then retry. An identical snapshot at the current revision is a no-op. This is a bounded personal snapshot, not merge-on-server.
- **Optional Owner `GET/PUT /api/v1/journal`** uses an independent revision and `{revision,journal}`; the starting value is `{revision:0,journal:null}`. The optional composition must inject the site's Journal validator or this route returns 404. The envelope is limited to 1 MiB; original image files, archive datasets, and credential fields are not accepted. Do not put credentials in journal notes. This endpoint does not sync the browser automatically.
- **Writer `POST /api/v1/feed`** accepts only `{symbol,interval,brokerSymbol,series}`. Symbols are `XAU/USD` and `XCU/USD`; intervals 5, 60 and 240 minutes (integer, digit string or M5/H1/H4). `series` contains one to 300 closed bars `[utcOpenEpochSeconds,open,high,low,close]`, strictly ascending. A feed older than the stored snapshot cannot replace it.
- **Owner `GET /api/v1/feed?symbol=XAU%2FUSD&interval=5`** returns the fresh, exact requested snapshot with `source:"MT5"`, UTC-second `lastClosedAt` and `receivedAt`, plus `stale:false,live:true`. Here “live” means recent closed candles, not market-open status or a tick quote. A missing or stale feed returns 404 with no series. Persistent state corruption/unavailability returns 503 rather than returning an empty watch, overwriting the existing file, or inventing data.
- **Owner `GET /api/v1/push`** reports `{enabled,publicKey}`; absent controller means disabled. **Owner `POST /api/v1/push`** takes a browser subscription JSON (optional `locale`: en/tr); **DELETE** takes only `{endpoint}`. The injected controller must validate and restrict the endpoint/provider before storing or contacting it. Disabled mutations return 404.

State files use mode 0600 and are written by synced temporary-file replacement. Do not run multiple service instances against one directory. Runtime data is plaintext in that private directory; back it up using trusted OS controls if desired. Local app JSON backup remains an independent manual option.
