import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import templatesPackage from "json-api-builder-input-templates";
import { readTree } from "./tree.js";
import { createFolder, createFile } from "./fsOps.js";
import { renderTemplate } from "./renderTemplate.js";
import { hookRouteIntoParent } from "./hookRoute.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_V6_DIR = path.resolve(__dirname, "../../public/v6");

const { templates, layouts } = templatesPackage;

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
    const candidate = path.resolve(PUBLIC_V6_DIR, `.${normalized}`);

    if (!candidate.startsWith(PUBLIC_V6_DIR + path.sep) && candidate !== path.join(PUBLIC_V6_DIR, "index.html")) {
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
 * Starts the v7 local HTTP server (reuses `public/v6/` UI):
 * - `POST /api/app` renders `templates.app.simple`
 * - `POST /api/routes` renders `templates.routes.simple` and hooks into parent
 * - `POST /api/endpoints` creates `<folder>/endpoints.js` AND hooks into parent
 */
export function startServer({ rootDir = process.cwd(), port = 3000 } = {}) {
    const resolvedRoot = path.resolve(rootDir);

    const server = http.createServer((req, res) => {
        const reqUrl = new URL(req.url ?? "/", "http://localhost");
        const pathname = reqUrl.pathname;

        if (req.method === "GET" && pathname === "/api/tree") {
            try {
                sendJson(res, 200, readTree(resolvedRoot));
            } catch (err) {
                sendJson(res, 500, { error: err.message });
            }
            return;
        }

        if (req.method === "GET" && pathname === "/api/info") {
            sendJson(res, 200, {
                name: "json-api-builder-cli",
                version: "7.0.0",
                format: "tree.json",
                flavor: "simple",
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
            try {
                const appCode = renderTemplate(templates.app.simple, layouts.app.simple);
                const result = createFile(resolvedRoot, "app.js", appCode);
                sendJson(res, 200, {
                    ok: true,
                    ...result,
                    source: "templates.app.simple",
                    tree: readTree(resolvedRoot)
                });
            } catch (err) {
                sendJson(res, 400, { ok: false, error: err.message });
            }
            return;
        }

        if (req.method === "POST" && pathname === "/api/routes") {
            readJsonBody(req)
                .then((body) => {
                    const folderPath = typeof body.path === "string" ? body.path.trim().replace(/^\/+|\/+$/g, "") : "";
                    if (!folderPath) {
                        throw new Error("Select a folder before creating routes.js.");
                    }
                    const relFilePath = `${folderPath}/routes.js`;
                    const routesCode = renderTemplate(templates.routes.simple, layouts.routes.simple);
                    const result = createFile(resolvedRoot, relFilePath, routesCode);
                    const hook = hookRouteIntoParent(resolvedRoot, folderPath, "routes.js");
                    sendJson(res, 200, {
                        ok: true,
                        ...result,
                        source: "templates.routes.simple",
                        hook,
                        tree: readTree(resolvedRoot)
                    });
                })
                .catch((err) => {
                    sendJson(res, 400, { ok: false, error: err.message });
                });
            return;
        }

        if (req.method === "POST" && pathname === "/api/endpoints") {
            readJsonBody(req)
                .then((body) => {
                    const folderPath = typeof body.path === "string" ? body.path.trim().replace(/^\/+|\/+$/g, "") : "";
                    if (!folderPath) {
                        throw new Error("Select a folder before creating endpoints.js.");
                    }
                    const relFilePath = `${folderPath}/endpoints.js`;
                    const endpointCode = [
                        'import { Hono } from "hono";',
                        "",
                        "const hono = new Hono();",
                        "",
                        'hono.get("/", (c) => c.json({ ok: true }));',
                        "",
                        "export default hono;"
                    ].join("\n");
                    const result = createFile(resolvedRoot, relFilePath, endpointCode);
                    const hook = hookRouteIntoParent(resolvedRoot, folderPath, "endpoints.js");
                    sendJson(res, 200, {
                        ok: true,
                        ...result,
                        source: "simple",
                        hook,
                        tree: readTree(resolvedRoot)
                    });
                })
                .catch((err) => {
                    sendJson(res, 400, { ok: false, error: err.message });
                });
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

            console.log(`json-api-builder-cli (v7 · auto-hook endpoints) running at ${url}`);
            console.log(`Scanning directory: ${resolvedRoot}`);

            resolve({ server, port: actualPort, url, rootDir: resolvedRoot });
        });
    });
}
