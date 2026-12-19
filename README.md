# json-api-builder-cli

An `npx`-runnable CLI with a built-in HTTP server and Monaco Editor UI.

Run it inside **any** folder — it reads `process.cwd()` recursively as JSON and displays the tree in your browser without writing anything to the target folder.

## Links

- **npm:** https://www.npmjs.com/package/json-api-builder-cli
- **GitHub:** https://github.com/keshavsoft/json-api-builder-cli
- **Issues:** https://github.com/keshavsoft/json-api-builder-cli/issues
- **GitHub Pages (HTML Story):** https://keshavsoft.github.io/json-api-builder-cli/

### Connected Ecosystem

- **Templates:** [GitHub](https://github.com/keshavsoft/json-api-builder-input-templates) · [npm](https://www.npmjs.com/package/json-api-builder-input-templates) · [Pages](https://keshavsoft.github.io/json-api-builder-input-templates/) — ESTree AST base templates (`app`, `routes`, `end-points`) + `*.layout.json` spacing rules.
- **Snippets:** [GitHub](https://github.com/keshavsoft/json-api-builder-input-snippets) · [npm](https://www.npmjs.com/package/json-api-builder-input-snippets) · [Pages](https://keshavsoft.github.io/json-api-builder-input-snippets/) — reusable `import` and `mount` ESTree AST splice fragments.
- **Input Docs Story:** [GitHub](https://github.com/keshavsoft/json-api-builder-input-docs) · [Pages](https://keshavsoft.github.io/json-api-builder-input-docs/) · [v2 Hook-Up Story](https://keshavsoft.github.io/json-api-builder-input-docs/monaco/v2/story/) — static HTML storyteller connecting templates and snippets.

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
├── docs/
│   └── index.html    # GitHub Pages HTML story linking the full ecosystem
└── package.json
```
