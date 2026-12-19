import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readTree } from "./tree.js";
import { createFolder, createFile } from "./fsOps.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_V2_DIR = path.resolve(__dirname, "../../public/v2");

const MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".ico": "image/x-icon"
};

function sendJson(res, statusCode, payload) {
    res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(payload, null, 2));
}

function readJsonBody(req) {
    return new Promise((resolve, reject) => {
        let body = "";
        req.on("data", (chunk) => {
            body += chunk;
            if (body.length > 1024 * 1024) {
                reject(new Error("Request body too large."));
                req.destroy();
            }
        });
        req.on("end", () => {
            if (!body.trim()) {
                resolve({});
                return;
            }
            try {
                resolve(JSON.parse(body));
            } catch {
                reject(new Error("Invalid JSON body."));
            }
        });
        req.on("error", reject);
    });
}

function serveStatic(reqPath, res) {
    const normalized = reqPath === "/" ? "/index.html" : reqPath;
    const candidate = path.resolve(PUBLIC_V2_DIR, `.${normalized}`);

    if (!candidate.startsWith(PUBLIC_V2_DIR + path.sep) && candidate !== path.join(PUBLIC_V2_DIR, "index.html")) {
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
 * Starts the v2 local HTTP server serving `public/v2/` and returning pure `tree.json`.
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
                // Returns pure tree.json directly (objects = folders, strings = files).
                const tree = readTree(resolvedRoot);
                sendJson(res, 200, tree);
            } catch (err) {
                sendJson(res, 500, { error: err.message });
            }
            return;
        }

        if (req.method === "GET" && pathname === "/api/info") {
            sendJson(res, 200, {
                name: "json-api-builder-cli",
                version: "2.0.0",
                format: "tree.json",
                rootDir: resolvedRoot
            });
            return;
        }

        if (req.method === "POST" && pathname === "/api/folder") {
            readJsonBody(req)
                .then((body) => {
                    const result = createFolder(resolvedRoot, body.path);
                    sendJson(res, 200, { ok: true, ...result, tree: readTree(resolvedRoot) });
                })
                .catch((err) => {
                    sendJson(res, 400, { ok: false, error: err.message });
                });
            return;
        }

        if (req.method === "POST" && pathname === "/api/app") {
            const simpleAppContent = [
                'import { Hono } from "hono";',
                "",
                "const app = new Hono();",
                "",
                'app.get("/", (c) => c.text("Hello from json-api-builder-cli"));',
                "",
                "export default app;",
                ""
            ].join("\n");

            try {
                const result = createFile(resolvedRoot, "app.js", simpleAppContent);
                sendJson(res, 200, { ok: true, ...result, tree: readTree(resolvedRoot) });
            } catch (err) {
                sendJson(res, 400, { ok: false, error: err.message });
            }
            return;
        }

        if (req.method === "POST" && pathname === "/api/file") {
            readJsonBody(req)
                .then((body) => {
                    const result = createFile(resolvedRoot, body.path);
                    sendJson(res, 200, { ok: true, ...result, tree: readTree(resolvedRoot) });
                })
                .catch((err) => {
                    sendJson(res, 400, { ok: false, error: err.message });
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

            console.log(`json-api-builder-cli (v2 · tree.json) running at ${url}`);
            console.log(`Scanning directory: ${resolvedRoot}`);

            resolve({ server, port: actualPort, url, rootDir: resolvedRoot });
        });
    });
}
