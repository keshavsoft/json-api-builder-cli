import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRouter } from "./router.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_V9_DIR = path.resolve(__dirname, "../../public/v9");

/**
 * Starts the v9 modular local HTTP server serving `public/v9/`.
 */
export function startServer({ rootDir = process.cwd(), port = 3000 } = {}) {
    const resolvedRoot = path.resolve(rootDir);
    const server = http.createServer(createRouter({ rootDir: resolvedRoot, publicDir: PUBLIC_V9_DIR }));

    return new Promise((resolve, reject) => {
        server.on("error", reject);
        server.listen(port, "127.0.0.1", () => {
            const address = server.address();
            const actualPort = typeof address === "object" && address ? address.port : port;
            const url = `http://localhost:${actualPort}`;

            console.log(`json-api-builder-cli (v9 · file delete + footers) running at ${url}`);
            console.log(`Scanning directory: ${resolvedRoot}`);

            resolve({ server, port: actualPort, url, rootDir: resolvedRoot });
        });
    });
}
