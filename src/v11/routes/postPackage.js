import path from "node:path";
import { createFile } from "../fs/createFile.js";
import { readTree } from "../fs/readTree.js";
import { sendJson } from "../http/sendJson.js";

function toPackageName(rootDir) {
    const raw = path.basename(path.resolve(rootDir)).toLowerCase();
    const cleaned = raw.replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
    return cleaned || "my-tally-api";
}

/**
 * Handles POST /api/package — creates a clean ESM package.json ready for Hono & Tally.
 */
export function postPackage(_req, res, { rootDir }) {
    try {
        const pkg = {
            name: toPackageName(rootDir),
            version: "1.0.0",
            type: "module",
            scripts: {
                start: "node server.js"
            },
            dependencies: {
                hono: "^4.7.0",
                "@hono/node-server": "^1.13.7",
                "tally-masters": "^1.10.1"
            }
        };
        const result = createFile(rootDir, "package.json", JSON.stringify(pkg, null, 2));
        sendJson(res, 200, {
            ok: true,
            ...result,
            source: "esm-hono-tally-masters",
            tree: readTree(rootDir)
        });
    } catch (err) {
        sendJson(res, 400, { ok: false, error: err.message });
    }
}
