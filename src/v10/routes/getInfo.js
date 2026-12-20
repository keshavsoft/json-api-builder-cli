import { sendJson } from "../http/sendJson.js";

/**
 * Handles GET /api/info
 */
export function getInfo(_req, res, { rootDir }) {
    sendJson(res, 200, {
        name: "json-api-builder-cli",
        version: "10.0.0",
        format: "tree.json",
        flavor: "simple",
        rootDir
    });
}
