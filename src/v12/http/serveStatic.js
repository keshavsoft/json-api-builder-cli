import fs from "node:fs";
import path from "node:path";
import { MIME_TYPES } from "./mimeTypes.js";
import { sendJson } from "./sendJson.js";

/**
 * Serves static assets from publicDir (including directory index.html) with traversal guard.
 */
export function serveStatic(publicDir, reqPath, res) {
    let normalized = reqPath === "/" ? "/index.html" : reqPath;
    if (normalized.endsWith("/")) {
        normalized += "index.html";
    }
    let candidate = path.resolve(publicDir, `.${normalized}`);

    if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
        candidate = path.join(candidate, "index.html");
    }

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
