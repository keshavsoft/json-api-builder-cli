import fs from "node:fs";
import path from "node:path";
import { MIME_TYPES } from "./mimeTypes.js";
import { sendJson } from "./sendJson.js";

/**
 * Serves static assets from publicDir with a strict path-traversal guard.
 */
export function serveStatic(publicDir, reqPath, res) {
    const normalized = reqPath === "/" ? "/index.html" : reqPath;
    const candidate = path.resolve(publicDir, `.${normalized}`);

    if (!candidate.startsWith(publicDir + path.sep) && candidate !== path.join(publicDir, "index.html")) {
        sendJson(res, 403, { error: "Forbidden" });
        return;
    }

    if (!fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) {
        sendJson(res, 404, { error: "Not found" });
        return;
    }

    const ext = path.extname(candidate).toLowerCase();
    const contentType = MIME_TYPES[ext] ?? "application/octet-stream";
    res.writeHead(200, { "Content-Type": contentType });
    fs.createReadStream(candidate).pipe(res);
}
