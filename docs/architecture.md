# Architecture Guide (`json-api-builder-cli` `v12`)

This document explains how `json-api-builder-cli` stays simple, safe, and easy to extend by keeping **every file small and single-purpose**.

---

## Core Design Principles

1. **Zero Pollution of Target Directory**
   - `process.cwd()` is the **user's project directory** (scanned for `tree.json` and written to only when requested).
   - `import.meta.url` / `__dirname` resolves the **CLI package's own `public/` directory**.
   - Keeping those two paths strictly separate lets `npx json-api-builder-cli` run cleanly in any folder.

2. **One File, One Function**
   - Rather than a monolithic `server.js` or `actions.js`, every HTTP handler, filesystem helper, AST helper, API client call, and DOM event listener lives in its own ~10–40 line file.
   - Reading the folder tree tells you the entire application story at a glance.

3. **Version Isolation**
   - Every major iteration (`src/v1`–`src/v12`, `public/v2`–`public/v12`) is preserved intact.
   - You can always test or revert to an older behavior with `--v<N>`.

---

## Backend Layers (`src/v12/`)

```text
HTTP Request
   │
   ▼
server.js ──► router.js (ROUTE_TABLE: "METHOD /path" -> handler)
                 │
                 ├── routes/*.js     (thin HTTP adapters: parse input, call service, sendJson)
                 ├── http/*.js       (sendJson, readJsonBody, serveStatic, mimeTypes)
                 ├── fs/*.js         (resolveSafePath + tree/read/write/create/delete)
                 ├── codegen/*.js    (acorn AST splicing + astring layout printer)
                 └── runner/*.js     (child_process spawn, log buffer, CORS-free proxy fetch)
```

### Security Guards

- **Path Traversal Guard (`fs/resolveSafePath.js`)** — Every file/folder operation normalizes the path relative to `rootDir` and rejects anything escaping outside `rootDir + path.sep`.
- **Static Traversal Guard (`http/serveStatic.js`)** — Static asset serving ensures resolved files stay inside `public/v12/`.
- **Directory Protection (`fs/deleteFile.js`, `fs/writeFileContent.js`)** — Both `DELETE /api/file` and `PUT /api/file` check `fs.statSync(absPath).isFile()` and refuse to delete or overwrite directories.
- **Request Body Cap (`http/readJsonBody.js`)** — Limits incoming JSON bodies to `1 MB`.
- **Non-Destructive Creation (`fs/createFile.js`)** — Creation endpoints never overwrite existing files; only explicit `PUT /api/file` updates content.

---

## AST Auto-Hooking (`codegen/`)

When you create `routes.js` or `endpoints.js` inside a folder:

1. `hookRouteIntoParent.js` resolves the parent file:
   - Top-level folder (e.g. `receipts`) → parent is `app.js`, Hono instance is `app`.
   - Nested folder (e.g. `receipts/show`) → parent is `receipts/routes.js`, Hono instance is `hono`.
2. Parses the parent file with `acorn`.
3. Checks `hasImportForSource.js` to avoid duplicate imports.
4. Splices `buildImportNode()` after the last `ImportDeclaration`.
5. Splices `buildMountNode()` right before `ExportDefaultDeclaration`.
6. Computes clean blank lines (`buildBlankLines.js`) and prints back via `astring` (`renderTemplate.js`).

---

## Frontend Modularity (`public/v12/`)

### CSS (`public/v12/styles/`)
`index.css` is a pure `@import` hub loading:
- `tokens.css` (single place to tweak `--left-pane-width`, colors, etc.)
- `reset.css`
- `topHeader.css`
- `workspace.css`
- `leftPane/{container,toolbar,targetBar,treeList,footer}.css`
- `rightPane/{container,statusBar,contextBand,editor,footer}.css`
- `bottomFooter.css`

### JavaScript (`public/v12/js/`)
- `api/` — one file per backend endpoint (`fetchInfo`, `fetchTree`, `fetchFile`, `postPackage`, `postApp`, `postFolder`, `postFile`, `postRoutes`, `postEndpoints`, `putFile`, `deleteFile`)
- `catalog/` — declarative lists (`tallyPackages.js`, `endpointSnippets.js`)
- `channel/` — `notifyRunner.js` wrapping `BroadcastChannel("json-api-builder-cli")`
- `editors/` — `showJson.js`, `showFile.js`, `openFileInEditor.js`, `syncContextBands.js`, `updateRightFooter.js`
- `tree/` — `getIcon.js`, `getNodeAtPath.js`, `renderTree.js`, `updateTargetBar.js`, `countTreeEntries.js`, `updateLeftFooter.js`, `applyTree.js`
- `addListeners/` — one file per button or interaction

---

## Dual-Tab `BroadcastChannel` Contract

Channel name: **`"json-api-builder-cli"`**

Messages posted by Tab 1 (`/`):

```json
{
  "type": "FILE_SAVED",
  "time": "10:48:12 AM",
  "path": "receipts/show/endpoints.js",
  "snippet": "tally-masters · Ledger"
}
```

Tab 2 (`/runner/`) listens on the same channel and appends each event to its **Server & Builder Log**, keeping both tabs synchronized without adding WebSocket or database overhead.

---

## Extending `json-api-builder-cli`

- **Add a new API route:** create one file in `src/v12/routes/`, register it in `src/v12/router.js`.
- **Add a new Tally npm package to the dropdown:** add one entry to `public/v12/js/catalog/tallyPackages.js`.
- **Add a new `endpoints.js` handler snippet:** add one entry to `public/v12/js/catalog/endpointSnippets.js`.
- **Add a new fixed endpoint in `/runner/`:** add one entry to `public/v12/runner/js/catalog/fixedEndpoints.js`.
- **Resize the left pane:** edit `--left-pane-width` in `public/v12/styles/tokens.css`.
