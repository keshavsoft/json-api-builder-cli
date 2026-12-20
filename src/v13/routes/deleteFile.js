import { deleteFile } from "../fs/deleteFile.js";
import { readTree } from "../fs/readTree.js";
import { sendJson } from "../http/sendJson.js";

/**
 * Handles DELETE /api/file?path=<relPath>
 */
export function handleDeleteFile(_req, res, { rootDir, reqUrl }) {
    const relPath = reqUrl.searchParams.get("path") ?? "";
    try {
        const result = deleteFile(rootDir, relPath);
        sendJson(res, 200, { ok: true, ...result, tree: readTree(rootDir) });
    } catch (err) {
        sendJson(res, 400, { ok: false, error: err.message });
    }
}
