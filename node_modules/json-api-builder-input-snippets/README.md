# json-api-builder-input-snippets

Pure, versioned ESTree AST splice snippets (`import`, `mount`) for KeshavSoft JSON API Builder.

## Links

- **npm:** https://www.npmjs.com/package/json-api-builder-input-snippets
- **GitHub:** https://github.com/keshavsoft/json-api-builder-input-snippets
- **Issues:** https://github.com/keshavsoft/json-api-builder-input-snippets/issues
- **GitHub Pages:** https://keshavsoft.github.io/json-api-builder-input-snippets/
- **Monaco Studio:** https://keshavsoft.github.io/json-api-builder-input-snippets/monaco/
  - **v1 (Latest):** https://keshavsoft.github.io/json-api-builder-input-snippets/monaco/v1/
    - [Complete JSON (JSONPath)](https://keshavsoft.github.io/json-api-builder-input-snippets/monaco/v1/json/)
    - [`app` snippets](https://keshavsoft.github.io/json-api-builder-input-snippets/monaco/v1/app/) (`import`, `mount`)
    - [`routes` snippets](https://keshavsoft.github.io/json-api-builder-input-snippets/monaco/v1/routes/) (`import`, `mount`)
    - [`end-points` snippets](https://keshavsoft.github.io/json-api-builder-input-snippets/monaco/v1/end-points/) (`import`, `mount`)
- **JSON Bundle (`v1`):** https://keshavsoft.github.io/json-api-builder-input-snippets/json/v1/index.json
- **Companion Templates Repo:** https://github.com/keshavsoft/json-api-builder-input-templates

## Install & Usage

```bash
npm install json-api-builder-input-snippets
```

```js
import snippetsPackage from "json-api-builder-input-snippets";

const { snippets } = snippetsPackage;
// snippets.app.import / snippets.app.mount
// snippets.routes.import / snippets.routes.mount
// snippets.endPoints.import / snippets.endPoints.mount
```

Or fetch directly from GitHub Pages in the browser:

```js
import bundle from "https://keshavsoft.github.io/json-api-builder-input-snippets/json/v1/index.json" with { type: "json" };
```

## Structure

- `src/v1/app/`: `import.estree.json`, `mount.estree.json`
- `src/v1/routes/`: `import.estree.json`, `mount.estree.json`
- `src/v1/end-points/`: `import.estree.json`, `mount.estree.json`
- `docs/json/`: Published JSON bundles (`v1/index.json` and `index.json`)
- `docs/monaco/v1/`: Self-contained Monaco editors (`monaco/MonacoEditor.js` + `editors/{left,right}` + `addListeners/{bindings.json, actions.js}`) for `json/`, `app/`, `routes/`, and `end-points/`

## Scripts

```bash
npm run build:json   # exports highest src/v* bundle to docs/json/
npm test             # validates all snippet AST nodes
```
# json-api-builder-input-snippets
