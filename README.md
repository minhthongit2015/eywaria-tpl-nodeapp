# Node App Template

A long-running Node.js worker for scheduled jobs, background processing, and queue consumers,
scaffolded as a five-package Eywarian workspace.

Not an MCP server (see `backend/mcp-server`) and not a REST API (see `backend/api`) — this is the
bare daemon shape everything else can be layered on top of.

```
pnpm install
pnpm dev        # eywarian-node-dev, loops continuously and restarts on a source change
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm build
pnpm start      # Run the built worker
node packages/runtime/dist/index.js --once   # One iteration, then exit
```

In the pandora container, `dev` is named in this app's `ports.json` block as `"portlessScripts": ["dev"]`: the worker runs as a service and listens on nothing, and that entry is what lists it in the devhub panel, so it can be started there or with `devhub up <this package> dev`. A block without it gives the panel no way to start it. An app generated from this template copies the entry into its own block.

## Packages

| Package | Owns |
| --- | --- |
| `runtime` | The process: CLI flag parsing, signal handling, the tsup bundle, Eywaria registration |
| `core` | The unit of work, the loop scheduler, and the single `eywariaTplNodeappCoreAPI` instance |
| `eywarian` | `defineEywarian`, the materialized API the Eywaria server reaches, and this app’s handle on the ecosystem (agents, brains, tools, peers) |
| `client` | Eywaria transport, connection lifecycle, and definition registration |
| `test` | Every test in the workspace; no production package ships its own |

### The lifecycle is not in the CLI entry

`eywariaTplNodeappCoreAPI` holds the loop handle and the running tally. That is what lets whoever asks the
worker to stop — a `SIGTERM` handler, or the Eywaria server — stop the loop that is actually
running, and what makes a remotely triggered iteration count on the same worker a scheduled one
does. `startLoop` refuses to leave two loops running: calling it twice stops the first.

`runIteration` still takes injectable `now`/`log` dependencies, so the rules stay unit-testable
without wall-clock time or real I/O. It reports each completed iteration back through
`onIteration` rather than counting for itself, so the tally lives with the lifecycle owner.

### `--once` stays offline

A cron invocation runs one iteration and exits without opening an Eywaria connection: paying for a
handshake to do a second of work is worse than not being addressable for that second. Loop mode
registers after the loop starts, and a registration failure is logged rather than fatal — a worker
that cannot reach Eywaria must still do its work.

## Layout

```
eywaria-tpl-nodeapp/
├── package.json            # workspace orchestration only
├── tsconfig.base.json      # shared compiler options extended by every package
├── eslint.config.mjs       # the one flat ESLint config; `pnpm lint` runs `eslint .` here
├── .prettierrc / .prettierignore
└── packages/
    ├── core/src/{index.ts,worker.ts,EywariaTplNodeappCoreAPI.ts,EywariaTplNodeappCoreService.ts,notes/}  # notes/: per-person data, owner asked on every call
    ├── runtime/src/index.ts        # CLI entry, signals, Eywaria registration
    ├── eywarian/src/{EywariaTplNodeappEywarianAPI.ts,eywariaTplNodeappEywarian.ts,notes/}  # notes/: the caller's principal id and the store shelf
    ├── client/src/bootstrapEywariaClient.ts
    └── test/src/{core,eywarian,client}/
```

Only `packages/runtime` emits. The others' `main`/`types` point at `./src/index.ts`, and the
runtime's tsup config lists them in `noExternal` so they are bundled at build time — Node's ESM
loader cannot execute raw `.ts` through a workspace symlink.

Linting and formatting are owned once at the root — `eslint .` and `prettier` run over the whole
workspace, so no package carries its own copy of either config or its devDependencies. Only
`build`, `typecheck`, and `test` fan out per package, and every root script filters to
`@eywaria-tpl-nodeapp/*`: a bare `pnpm -r` from a generated project would fan out across the whole
Pandora container.

## Configuration

Copy `packages/runtime/.env.example` to `packages/runtime/.env`:

```bash
LOG_LEVEL=info
INTERVAL_MS=5000
```

## CLI mode

```bash
node packages/runtime/dist/index.js          # loop until SIGINT/SIGTERM
node packages/runtime/dist/index.js --once   # one iteration, then exit
```

The same build serves both as a daemon under a process manager and as a one-shot job triggered by
an external scheduler.

## Running as a service

`service install` registers the worker with the operating system, so it starts when the person logs in
and comes back after a crash, with no terminal open - a LaunchAgent on macOS, a systemd user unit on
Linux, a logon task on Windows (app-platform's `service` module):

```bash
pnpm build
node packages/runtime/dist/index.js service install       # registers it, starts it now (--no-start: at the next login)
node packages/runtime/dist/index.js service status        # exit 3 unless it runs; --json for a script
node packages/runtime/dist/index.js service stop          # ends it; it returns at the next login
node packages/runtime/dist/index.js service uninstall
```

- **It runs the build**, from the folder that holds its `.env`: a service keeps the arguments it was
  installed with, so `install` from source (`pnpm dev`) is refused.
- **A shutdown by signal is a clean exit**, which is not restarted; a crash is - so `service stop`
  and the system's own stop at logout are not undone by the supervisor.
- Its log is `~/.eywaria/<eywarian id>/logs/service.log`, beside the key the eywarian signs in with.
  `PATH` is the installing terminal's. On Linux it runs while the person is logged in; `loginctl
enable-linger` keeps it across logouts.

## Replacing the worker

1. Rewrite `runIteration` in `packages/core/src/worker.ts` with real logic.
2. Leave `startLoop` alone unless the scheduling itself changes — its self-rescheduling
   `setTimeout` is what stops a slow iteration from overlapping the next one.

   The loop is a **scheduler**: work that is due because the clock says so. It is never a
   way to find out whether something happened elsewhere. Polling a peer for state is
   forbidden in Eywaria — components talk over LiteRPC, and anything that happens over time
   arrives as an event subscribed to on the instance that owns it. An instance with no
   listen interface gets one added to its contract; it does not get asked again on a timer.

3. Expose anything new through `EywariaTplNodeappCoreAPI` and wire it into `EywariaTplNodeappCoreService`, so the
   Eywaria server reaches it too.
4. `packages/runtime/src/index.ts` should not need to change: it only wires CLI flags and process
   signals to the core API.

## Registering with Eywaria

An Eywaria server admits only programs someone registered, and this one is a **standalone**
eywarian: it runs on its own and signs in as itself, with an API key of its own. Its eywarian id is
the id its definition declares (`eywarian:<id>`), chosen once and never reused.

It is declared in `eywaria.registration.json` at this project's root — set `eywarianId` to its
definition's id when you rename it. A key is never copied by hand:

- **Locally**, the development Eywaria server applies every manifest of the container on start;
  after a database reset, a main-store switch, or a new manifest, run
  `devhub run @eywaria/registry-cli eywaria-registry -- apply`. Its key is written to
  `~/.eywaria/<id>/keys/<server>.json` (one per server and main store), where
  `signInEywarianWithApiKey` (`@eywaria/eywaria-client/node`) finds it for the server it dials.
- **Anywhere else**, run `eywaria-registry apply --endpoint <wss url> --keys-out <dir>` signed in with
  your own key, and give the process the key written to `<dir>/<id>.json` as `EYWARIA_API_KEY` with
  `EYWARIA_TENANT_ID` and `EYWARIA_SECURITY_DOMAIN_ID` — or register it on the console's Eywarians
  page.

Unregistered, it is refused at sign-in with `EYWARIAN_NOT_REGISTERED`; it never signs in as a
person or with the server's shared development key.

## Users, permissions and data from Eywaria

Once it connects, Eywaria is its user system too; it writes none of it. Declare who may do what in an
access manifest on its definition (`defineAccessManifest`, `access:`) — protected operations are
refused by the server before they reach it — read who called with `currentCaller()` and
`caller.can(...)` instead of keeping a user table, and ask its one store for tables,
`(await eywaria.store()).table(name, spec)`, a person's own data in their store,
`eywaria.store({ for: currentCaller() })`, kept in this eywarian's custody. Its users are managed on the Eywaria console at
`/eywarians/eywarian:<id>/users`; build an access page of its own only when that is not enough. The
guide, with worked examples: `eywaria/technical-docs/best-practices/eywarian-authoring.md` in the
Pandora container.

The worked example of that is `notes/`: `PersonalNotesService` (`@eywaria-tpl-nodeapp/core`) keeps each person's notes by the
principal id of whoever is calling, over a shelf `StoreNoteShelfImpl` supplies from this app's own store
(`@eywaria-tpl-nodeapp/eywarian`, with `callerPrincipalId` reading `currentCaller()`) - no `users` table, no email key, no
credential. Its tests write as one caller and read as another. Delete it, or grow it into what the app keeps
for people; whatever per-person data you add is keyed the same way.
