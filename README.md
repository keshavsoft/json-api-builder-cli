# json-api-builder-cli

An **`npx`-runnable local API Studio** with a built-in HTTP server, modular Hono code generator, Monaco Editor UI, and a dual-tab **Runner & Endpoint Tester** communicating over `BroadcastChannel`.

Run it inside **any empty (or existing) folder** — it scans `process.cwd()` recursively as `tree.json` and lets you visually build, wire, edit, delete, run, and test Hono APIs **without installing anything into the target folder** until you choose to create project files.

---

## Table of Contents

- [Why This Tool Exists](#why-this-tool-exists)
- [Links & Ecosystem](#links--ecosystem)
- [Quick Start](#quick-start)
- [CLI Options & Version Flags](#cli-options--version-flags)
- [Two-Tab Workflow (Builder + Runner)](#two-tab-workflow-builder--runner)
- [Features at a Glance (`v12`)](#features-at-a-glance-v12)
- [REST API Reference (`v12`)](#rest-api-reference-v12)
- [Modular Architecture (`v12`)](#modular-architecture-v12)
- [Version History (`v1` → `v12`)](#version-history-v1--v12)
- [End-to-End Example: Integrating TallyPrime](#end-to-end-example-integrating-tallyprime)
- [Deep-Dive Guides](#deep-dive-guides)
- [Troubleshooting](#troubleshooting)

---

## Why This Tool Exists

When building modular Hono APIs with `app.js` → `routes.js` → `endpoints.js`:

1. **`process.cwd()` stays clean** — the CLI's HTTP server and `public/` UI live entirely inside the `npx` package. Nothing is copied into your project folder unless you click a creation button.
2. **AST-based auto-hooking** — creating `routes.js` or `endpoints.js` automatically parses the parent file (`app.js` or `<parent>/routes.js`) with `acorn`, splices in the `import` and `.route(...)` call, and formats it with `astring`.
3. **One-file, one-function codebase** — both `src/v12/` (backend) and `public/v12/` (frontend) are split into small, self-documenting files so anyone can read, understand, and tweak a single feature safely.
4. **Dual-tab separation** — Tab 1 (`/`) stays focused on building and editing code; Tab 2 (`/runner/`) runs `node app.js` in a child process and displays live JSON responses without cluttering your editor.

---

## Links & Ecosystem

- **npm:** https://www.npmjs.com/package/json-api-builder-cli
- **GitHub:** https://github.com/keshavsoft/json-api-builder-cli
- **Issues:** https://github.com/keshavsoft/json-api-builder-cli/issues
- **GitHub Pages (HTML Story):** https://keshavsoft.github.io/json-api-builder-cli/

### Connected Packages

| Package | Role | Links |
|---|---|---|
| **`json-api-builder-input-templates`** | Versioned ESTree AST base templates (`app`, `routes`, `end-points`) + `*.layout.json` spacing rules | [GitHub](https://github.com/keshavsoft/json-api-builder-input-templates) · [npm](https://www.npmjs.com/package/json-api-builder-input-templates) |
| **`json-api-builder-input-snippets`** | Reusable `import` and `mount` ESTree AST splice fragments | [GitHub](https://github.com/keshavsoft/json-api-builder-input-snippets) · [npm](https://www.npmjs.com/package/json-api-builder-input-snippets) |
| **`json-api-builder-input-docs`** | Static HTML storyteller connecting templates and snippets | [GitHub](https://github.com/keshavsoft/json-api-builder-input-docs) · [Pages](https://keshavsoft.github.io/json-api-builder-input-docs/) |

---

## Quick Start

### Prerequisites

- **Node.js `>= 18`** (Node 20+ recommended)
- Modern browser (Chrome, Edge, Firefox)

### Run via `npx`

```bash
mkdir my-api
cd my-api
npx json-api-builder-cli
```

Open the URL printed in your terminal (default: `http://localhost:3000`).

### Run Locally from This Repo

```bash
cd my-api
node path/to/json-api-builder-cli/bin/cli.js --port 3000
```

### Choose a Custom Port

```bash
npx json-api-builder-cli --port 4000
# or
npx json-api-builder-cli -p 4000
# or
npx json-api-builder-cli --port=4000
```

---

## CLI Options & Version Flags

Every major milestone is preserved side-by-side in `src/v1`–`src/v12`. By default, `json-api-builder-cli` launches **`v12`**.

| Flag | Description |
|---|---|
| `--port <n>`, `-p <n>`, `--port=<n>` | Port for the studio HTTP server (default: `3000`; `0` picks a free port) |
| `--v1` … `--v11` | Launch any preserved earlier version (`v1` through `v11`) |
| *(no version flag)* | Launches latest default (**`v12`**) |

Programmatic exports are also available in `package.json`:

```js
import { startServer } from "json-api-builder-cli";       // v12 default
import { startServer as startV8 } from "json-api-builder-cli/v8";
```

---

## Two-Tab Workflow (Builder + Runner)

```text
Tab 1: Builder (http://localhost:3000/)
  ├── Left Pane:  Context-aware toolbar (+ package.json, + app.js, + routes.js, + endpoints.js, + Folder, + File)
  │               Interactive explorer tree with icons (📁 🚀 🔀 ⚡ 📦 📄)
  │               Left footer (live folder & file counts)
  ├── Right Pane: Monaco Editor (tree.json OR clicked file content)
  │               Context bands for package.json & endpoints.js
  │               Save (Ctrl+S) and safe file-only Delete buttons
  │               Right footer (file name · line count · language)
  └── Top Header: "Open Runner ↗" button
        │
        │  BroadcastChannel("json-api-builder-cli")
        ▼
Tab 2: Runner & Tester (http://localhost:3000/runner/)
  ├── Top Bar:    Start Server / Stop + status pill (Stopped / :3001 Running)
  │               Endpoint dropdown + Show button
  ├── Left Pane:  Live Server & Builder Log (stdout, stderr, system, Builder FILE_SAVED events)
  └── Right Pane: Full-screen Monaco JSON viewer (exact response + status code + latency ms)
```

- **Zero CORS issues:** Tab 2 never fetches `localhost:3001` directly from the browser. It calls `POST /api/runner/fetch` on `:3000`, which proxies the request server-side and returns `{ ok, status, durationMs, isJson, body }`.
- **Crash isolation:** Your generated app runs in a separate `child_process.spawn("node", ["app.js"])` process. If your code throws a syntax error, only `:3001` stops — your studio on `:3000` stays alive.
- **Automatic cleanup:** A `process.on("exit")` hook kills the spawned child process when you stop the CLI with `Ctrl+C`.

---

## Features at a Glance (`v12`)

- **Recursive `tree.json` scanner** — matches KeshavSoft format (objects = folders, strings = files). Ignores `node_modules`, `.git`, `.DS_Store`, `Thumbs.db`.
- **Context-aware creation buttons:**
  - At `. (root)`: shows **`+ package.json`** and **`+ app.js`** (each hides once created).
  - Inside any folder: shows **`+ routes.js`** and **`+ endpoints.js`** (each hides once created in that folder).
  - Always available: **`+ Folder`** and **`+ File`**.
- **Automatic AST route hooking:**
  - Creating `api/routes.js` hooks `import apiRoutes from "./api/routes.js";` and `app.route("/api", apiRoutes);` into `app.js`.
  - Creating `api/v1/routes.js` hooks into `api/routes.js`.
  - Creating `api/v1/receipts/endpoints.js` hooks into `api/v1/routes.js`.
- **Auto-open on create** — creating `package.json`, `app.js`, `routes.js`, or `endpoints.js` immediately opens it in Monaco with syntax highlighting.
- **Context bands above Monaco:**
  - **`package.json`:** dropdown of KeshavSoft Tally npm packages (`tally-masters`, `tally-simple`, `tally-import`, `tally-company`, `tally-http-json`) + **`+ Add`** button (auto-saves).
  - **`endpoints.js`:** dropdown of `tally-masters` handlers (`Ledger`, `StockItem`, `Unit`) + **`Insert`** button (inserts clean async Hono handler with `try/catch` returning `502` on errors, and auto-saves).
- **Edit & Save (`Ctrl+S` / `Cmd+S`)** — edit any file directly in Monaco and save via `PUT /api/file`.
- **Safe file-only Delete** — red **`Delete`** button appears only while viewing a file, asks for confirmation, refuses directories, and prevents path traversal.
- **Three-level footers** — left pane (`N folders · M files`), right pane (`file · lines · language`), and main bottom status bar (timestamped last action).
- **Dedicated Runner tab (`/runner/`)** — start/stop `node app.js` on port `3001`, watch live logs, receive `BroadcastChannel` events from the Builder tab, pick an endpoint, and view the full JSON response in Monaco.

---

## REST API Reference (`v12`)

All studio API routes are served on `http://localhost:3000` (or your chosen `--port`).

### Workspace & Info

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/info` | Returns `{ name, version, format, flavor, rootDir }` |
| `GET` | `/api/tree` | Returns recursive `tree.json` of `process.cwd()` |

### File & Folder Operations

| Method | Endpoint | Body / Query | Purpose |
|---|---|---|---|
| `GET` | `/api/file?path=<rel>` | Query: `path` | Reads UTF-8 file contents strictly inside `rootDir` |
| `POST` | `/api/file` | `{ "path": "notes.txt" }` | Creates an empty file (non-destructive) |
| `PUT` | `/api/file` | `{ "path": "app.js", "content": "..." }` | Saves edited file content (refuses directories) |
| `DELETE` | `/api/file?path=<rel>` | Query: `path` | Deletes a single file (refuses directories & path escape) |
| `POST` | `/api/folder` | `{ "path": "api/v1" }` | Creates directory recursively |

### Code Generation

| Method | Endpoint | Body | Purpose |
|---|---|---|---|
| `POST` | `/api/package` | *(none)* | Creates ESM `package.json` with `hono`, `@hono/node-server`, and `tally-masters: "^1.10.1"` |
| `POST` | `/api/app` | *(none)* | Renders `templates.app.simple` into `app.js` |
| `POST` | `/api/routes` | `{ "path": "api/v1" }` | Renders `templates.routes.simple` into `<path>/routes.js` and auto-hooks into parent |
| `POST` | `/api/endpoints` | `{ "path": "receipts/show" }` | Creates `<path>/endpoints.js` and auto-hooks into parent |

### Runner & Proxy

| Method | Endpoint | Body | Purpose |
|---|---|---|---|
| `GET` | `/api/runner/status` | *(none)* | Returns `{ ok, running, port, url, pid, logs }` |
| `POST` | `/api/runner/start` | `{ "port": 3001 }` *(optional)* | Spawns `node app.js` with `PORT` and captures logs |
| `POST` | `/api/runner/stop` | *(none)* | Kills the running child process |
| `POST` | `/api/runner/fetch` | `{ "path": "/receipts/show" }` | Server-side proxy `GET` to `http://localhost:<port><path>` |

---

## Modular Architecture (`v12`)

Every file has a single, clear responsibility — no giant monoliths.

```text
json-api-builder-cli/
├── bin/cli.js                         # Parses --port and --v1..--v12, starts server
├── src/v12/
│   ├── index.js                       # Public exports
│   ├── server.js                      # Creates HTTP server and binds 127.0.0.1
│   ├── router.js                      # Route table mapping METHOD /path -> handler
│   ├── http/
│   │   ├── mimeTypes.js               # File extension -> Content-Type map
│   │   ├── sendJson.js                # JSON response writer
│   │   ├── readJsonBody.js            # Safe 1 MB JSON body parser
│   │   └── serveStatic.js             # Static asset server with traversal guard
│   ├── fs/
│   │   ├── resolveSafePath.js         # Guarantees path stays inside rootDir
│   │   ├── readTree.js                # Recursive tree.json scanner
│   │   ├── readFileContent.js         # Safe UTF-8 reader
│   │   ├── writeFileContent.js        # Safe UTF-8 writer (refuses directories)
│   │   ├── createFolder.js            # Recursive mkdir helper
│   │   ├── createFile.js              # Non-destructive file creator
│   │   └── deleteFile.js              # Safe file-only unlink
│   ├── codegen/
│   │   ├── renderTemplate.js          # ESTree + layout.json printer (astring)
│   │   ├── buildImportNode.js         # ESTree default import builder
│   │   ├── buildMountNode.js          # ESTree instance.route(...) builder
│   │   ├── toLocalName.js             # segment -> camelCase identifier
│   │   ├── hasImportForSource.js      # Duplicate-import guard
│   │   ├── buildBlankLines.js         # Layout spacing calculator
│   │   └── hookRouteIntoParent.js     # Parses parent with acorn, splices import + mount
│   ├── runner/
│   │   ├── state.js                   # Child process state, log ring buffer, exit cleanup
│   │   ├── startApp.js                # Spawns node app.js with PORT env
│   │   ├── stopApp.js                 # Terminates child process
│   │   ├── getRunnerStatus.js         # Status + recent logs snapshot
│   │   └── proxyFetch.js              # CORS-free fetch proxy with durationMs
│   └── routes/                        # One tiny file per HTTP endpoint
└── public/v12/
    ├── index.html                     # Tab 1: Builder UI
    ├── styles/                        # Modular CSS (@import hub + leftPane/ + rightPane/)
    ├── monaco/MonacoEditor.js         # Reusable Monaco AMD loader wrapper
    ├── js/                            # api/, catalog/, channel/, editors/, tree/, addListeners/
    └── runner/                        # Tab 2: Dedicated Runner & Tester UI
        ├── index.html
        ├── styles/index.css
        └── js/                        # api/, catalog/fixedEndpoints.js, index.js
```

---

## Version History (`v1` → `v12`)

Every version is preserved and runnable via `--v<N>`:

| Version | What Was Added |
|---|---|
| `v1` | Initial `npx` CLI, recursive folder scan, basic Monaco viewer |
| `v2` | KeshavSoft `tree.json` format + folder/file creation APIs |
| `v3`–`v4` | `json-api-builder-input-templates` ESTree rendering (`app.js`, `routes.js`) |
| `v5` | AST route hooking into parent files (`acorn` + `astring`) |
| `v6` | `simple` flavor snippets (no `(input)`), explorer icons, `+ endpoints.js` |
| `v7` | Auto-hooking `endpoints.js` into its parent (`app.js` / `routes.js`) |
| `v8` | Full modular backend (`http/`, `fs/`, `codegen/`, `routes/`) + modular `public/v8/` + `GET /api/file` click-to-view + wider left pane |
| `v9` | Safe file-only delete (`DELETE /api/file`) + three-level footers |
| `v10` | `POST /api/package` (`+ package.json`) + `PUT /api/file` (`Save` / `Ctrl+S`) |
| `v11` | `tally-masters` default + context bands for `package.json` and `endpoints.js` |
| **`v12`** | **Dual-tab Runner (`/runner/`) with `spawn` child process, live logs, proxy fetch, and `BroadcastChannel`** |

---

## End-to-End Example: Integrating TallyPrime

This walkthrough builds a working **TallyPrime Masters API** from an empty folder — returning **real Ledger records** over HTTP JSON — without writing boilerplate by hand.

### Prerequisites

1. **TallyPrime** running locally with HTTP/XML server enabled (default port **`9000`**).
2. A company open in TallyPrime.
3. Node.js `>= 18`.

### Step 1 — Launch the Studio in an Empty Folder

```bash
mkdir test-app
cd test-app
npx json-api-builder-cli --port 3000
```

Open **`http://localhost:3000`**.

### Step 2 — Create `package.json` and `app.js`

1. With **`. (root)`** selected, click **`+ package.json`**.
   - Creates an ESM `package.json` with `hono`, `@hono/node-server`, and **`tally-masters`**.
   - Opens automatically in Monaco with the **npm dependency** context band at the top.
   - *(Optional)* Add extra Tally packages like `tally-simple` or `tally-import` using the dropdown + **`+ Add`**.
2. Click **`. (root)`** again, then click **`+ app.js`**.
   - Creates `app.js` from `json-api-builder-input-templates` and opens it in Monaco.
   - *(Make sure your `app.js` calls `serve(...)` on `Number(process.env.PORT || 3001)` — included in `json-api-builder-input-templates` `v2` / `1.2.0+`.)*

### Step 3 — Build the Route Tree

1. Click **`+ Folder`** → name it **`receipts`**.
2. Click **`+ routes.js`** → creates `receipts/routes.js` and auto-hooks `app.route("/receipts", receiptsRoutes);` into `app.js`.
3. Click **`+ Folder`** (inside `receipts`) → name it **`show`**.
4. Click **`+ endpoints.js`** → creates `receipts/show/endpoints.js` and auto-hooks `hono.route("/show", showEndpoints);` into `receipts/routes.js`.

Your folder tree now looks like:

```text
test-app/
├── package.json
├── app.js
└── receipts/
    ├── routes.js
    └── show/
        └── endpoints.js
```

### Step 4 — Wire `tally-masters` into `endpoints.js`

With `receipts/show/endpoints.js` open in Monaco:

1. In the blue **Tally handler** context band above the editor, select **`tally-masters · Ledger`**.
2. Click **`Insert`**.

It writes and saves:

```js
import { Hono } from "hono";
import { Ledger } from "tally-masters";

const hono = new Hono();

hono.get("/", async (c) => {
    try {
        const data = await Ledger();
        return c.json(data);
    } catch (err) {
        return c.json({ ok: false, error: err.message }, 502);
    }
});

export default hono;
```

### Step 5 — Install Dependencies

In a terminal inside `test-app/`:

```bash
npm install
```

### Step 6 — Run & Test in Tab 2 (`/runner/`)

1. In Tab 1 (`http://localhost:3000/`), click **`Open Runner ↗`** in the top header.
2. In Tab 2 (`http://localhost:3000/runner/`), click **`Start Server`**.
   - Watch the status pill turn green (**`:3001 Running`**) and logs print:
     ```text
     [system] Starting: node app.js (PORT=3001)
     [stdout] Server running on http://localhost:3001
     ```
3. Pick **`GET /receipts/show`** in the dropdown and click **`Show`**.
4. The full JSON response from TallyPrime appears right inside Monaco with status code and timing (e.g. **`200 · 180 ms`**):

```json
[
  {
    "tallyName": "360 one Quant Fund on 20.08.24",
    "tallyType": "Ledger",
    "tallyReservedname": "",
    "parent": "Investments",
    "closingbalance": -250000
  },
  {
    "tallyName": "3F Industries Ltd",
    "tallyType": "Ledger",
    "parent": "Sundry Debtors",
    "closingbalance": 86567
  }
]
```

*(You can also visit `http://localhost:3001/receipts/show` directly in any browser tab, `curl`, or frontend `fetch()`.)*

---

## Deep-Dive Guides

- [docs/architecture.md](docs/architecture.md) — Modular backend/frontend design, `BroadcastChannel` contract, and security guards.
- [docs/tally-integration.md](docs/tally-integration.md) — Full 7-repo TallyPrime architecture, `tally-masters` vs `tally-http-json`, and local vs cloud WebSocket mode.

---

## Troubleshooting

| Symptom | Cause & Fix |
|---|---|
| `node app.js` exits immediately with no port | Older `json-api-builder-input-templates` `v1` only exports `app`. Use `v2` (`1.2.0+`) or add `serve({ fetch: app.fetch, port: Number(process.env.PORT || 3001) })` before `export default app;`. |
| `serveStatic: root path './public' is not found` | Create an empty `public/` folder in your project root (harmless warning if unused). |
| `502` or connection refused when hitting `/receipts/show` | Ensure TallyPrime is running with HTTP server enabled on port `9000` and a company is open. |
| Port `3000` or `3001` already in use | Stop the previous process with `Ctrl+C`, or start the studio with `--port 4000`. |
| Edited `endpoints.js` not reflected on `:3001` | In Tab 2 (`/runner/`), click **`Stop`** then **`Start Server`** so Node reloads the updated ES module. |

---

## License

ISC © [KeshavSoft](https://github.com/keshavsoft)
