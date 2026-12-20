import { readFileContent } from "../fs/readFileContent.js";
import { sendJson } from "../http/sendJson.js";

/**
 * Handles GET /api/file?path=<relPath>
 */
export function getFile(_req, res, { rootDir, reqUrl }) {
    const relPath = reqUrl.searchParams.get("path") ?? "";
    try {
        const result = readFileContent(rootDir, relPath);
        sendJson(res, 200, { ok: true, ...result });
    } catch (err) {
        sendJson(res, 400, { ok: false, error: err.message });
    }
}
