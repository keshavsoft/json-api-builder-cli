import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readTree } from "./tree.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "../../public");

const MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".ico": "image/x-icon"
};

function sendJson(res, statusCode, payload) {
    res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(payload, null, 2));
}

function serveStatic(reqPath, res) {
    const cleanPath = reqPath === "/" ? "/index.html" : reqPath;
    const candidate = path.resolve(PUBLIC_DIR, `.${cleanPath}`);

    // Prevent path traversal outside PUBLIC_DIR.
    if (!candidate.startsWith(PUBLIC_DIR + path.sep) && candidate !== path.join(PUBLIC_DIR, "index.html")) {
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

/**
 * Starts the local HTTP server inside the CLI package.
 *
 * @param {object} options
 * @param {string} [options.rootDir=process.cwd()] - Target directory to scan.
 * @param {number} [options.port=3000] - Port to listen on (0 picks a free port).
 * @returns {Promise<{ server: http.Server, port: number, url: string, rootDir: string }>}
 */
export function startServer({ rootDir = process.cwd(), port = 3000 } = {}) {
    const resolvedRoot = path.resolve(rootDir);

    const server = http.createServer((req, res) => {
        const reqUrl = new URL(req.url ?? "/", "http://localhost");
        const pathname = reqUrl.pathname;

        if (req.method === "GET" && pathname === "/api/tree") {
            try {
                const tree = readTree(resolvedRoot);
                sendJson(res, 200, { rootDir: resolvedRoot, tree });
            } catch (err) {
                sendJson(res, 500, { error: err.message });
            }
            return;
        }

        if (req.method === "GET" && pathname === "/api/info") {
            sendJson(res, 200, {
                name: "json-api-builder-cli",
                version: "1.0.0",
                rootDir: resolvedRoot
            });
            return;
        }

        if (req.method === "GET") {
            serveStatic(pathname, res);
            return;
        }

        sendJson(res, 405, { error: "Method not allowed" });
    });

    return new Promise((resolve, reject) => {
        server.on("error", reject);
        server.listen(port, "127.0.0.1", () => {
            const address = server.address();
            const actualPort = typeof address === "object" && address ? address.port : port;
            const url = `http://localhost:${actualPort}`;

            console.log(`json-api-builder-cli running at ${url}`);
            console.log(`Scanning directory: ${resolvedRoot}`);

            resolve({ server, port: actualPort, url, rootDir: resolvedRoot });
        });
    });
}
