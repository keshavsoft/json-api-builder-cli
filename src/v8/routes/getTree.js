import { readTree } from "../fs/readTree.js";
import { sendJson } from "../http/sendJson.js";

/**
 * Handles GET /api/tree
 */
export function getTree(_req, res, { rootDir }) {
    try {
        sendJson(res, 200, readTree(rootDir));
    } catch (err) {
        sendJson(res, 500, { error: err.message });
    }
}
