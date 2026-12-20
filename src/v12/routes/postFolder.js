import { createFolder } from "../fs/createFolder.js";
import { readTree } from "../fs/readTree.js";
import { readJsonBody } from "../http/readJsonBody.js";
import { sendJson } from "../http/sendJson.js";

/**
 * Handles POST /api/folder
 */
export function postFolder(req, res, { rootDir }) {
    readJsonBody(req)
        .then((body) => {
            const result = createFolder(rootDir, body.path);
            sendJson(res, 200, { ok: true, ...result, tree: readTree(rootDir) });
        })
        .catch((err) => {
            sendJson(res, 400, { ok: false, error: err.message });
        });
}
