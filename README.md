# json-api-builder-cli

An `npx`-runnable CLI with a built-in HTTP server and Monaco Editor UI.

Run it inside **any** folder — it reads `process.cwd()` recursively as JSON and displays the tree in your browser without writing anything to the target folder.

## Usage

```bash
npx json-api-builder-cli
# or choose a port:
npx json-api-builder-cli --port 4000
```

Locally from this workspace:

```bash
node ./bin/cli.js --port 3000
```

## Endpoints

- `GET /` — serves `public/index.html` (Monaco Editor viewer)
- `GET /api/info` — returns `{ name, version, rootDir }`
- `GET /api/tree` — recursively scans `process.cwd()` and returns `{ rootDir, tree }` (ignores `node_modules`, `.git`, `.DS_Store`, `Thumbs.db`)

## Structure

```text
json-api-builder-cli/
├── bin/
│   └── cli.js        # CLI entry point (reads process.cwd() and --port)
├── src/
│   └── v1/
│       ├── index.js  # Exports { readTree, startServer }
│       ├── tree.js   # Recursive folder/file tree reader
│       └── server.js # Built-in HTTP server serving public/ and /api/*
├── public/
│   ├── index.html    # Monaco Editor UI
│   ├── style.css
│   └── app.js
└── package.json
```
# json-api-builder-cli
