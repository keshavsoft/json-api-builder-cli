# json-api-builder-templates

Pure, versioned ESTree AST templates and per-file `*.layout.json` spacing metadata for KeshavSoft JSON API Builder.

## Structure

- `src/v1/app/`: `sendInput` and `simple` (`*.estree.json` + `*.layout.json`)
- `src/v1/routes/`: `sendInput` and `simple` (`*.estree.json` + `*.layout.json`)
- `src/v1/end-points/`: `sendInput` (`*.estree.json` + `*.layout.json`)
- `docs/json/`: Published JSON bundles (`v1/index.json` and `index.json`)
- `docs/monaco/`: Shared Monaco studio for viewing/editing templates with layout spacing and exploring `index.json` via JSONPath autocomplete

## Scripts

```bash
npm run build:json   # exports highest src/v* bundle to docs/json/
npm test             # validates all templates and layout metadata
```
# json-api-builder-input-templates
