import { writeFileContent } from "../fs/writeFileContent.js";
import { readTree } from "../fs/readTree.js";
import { readJsonBody } from "../http/readJsonBody.js";
import { sendJson } from "../http/sendJson.js";

/**
 * Handles PUT /api/file — saves edited file content from Monaco.
 */
export function putFile(req, res, { rootDir }) {
    readJsonBody(req)
        .then((body) => {
            if (typeof body.content !== "string") {
                throw new Error("File content must be a string.");
            }
            const result = writeFileContent(rootDir, body.path, body.content);
            sendJson(res, 200, { ok: true, ...result, tree: readTree(rootDir) });
        })
        .catch((err) => {
            sendJson(res, 400, { ok: false, error: err.message });
        });
}
