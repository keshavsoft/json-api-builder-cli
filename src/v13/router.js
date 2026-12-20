import { serveStatic } from "./http/serveStatic.js";
import { sendJson } from "./http/sendJson.js";
import { getInfo } from "./routes/getInfo.js";
import { getTree } from "./routes/getTree.js";
import { getFile } from "./routes/getFile.js";
import { postFolder } from "./routes/postFolder.js";
import { postFile } from "./routes/postFile.js";
import { postApp } from "./routes/postApp.js";
import { postRoutes } from "./routes/postRoutes.js";
import { postEndpoints } from "./routes/postEndpoints.js";
import { handleDeleteFile } from "./routes/deleteFile.js";
import { postPackage } from "./routes/postPackage.js";
import { putFile } from "./routes/putFile.js";
import { handleGetRunnerStatus } from "./routes/getRunnerStatus.js";
import { postRunnerStart } from "./routes/postRunnerStart.js";
import { postRunnerStop } from "./routes/postRunnerStop.js";
import { postRunnerFetch } from "./routes/postRunnerFetch.js";
import { handleGetRunnerDeps } from "./routes/getRunnerDeps.js";
import { postRunnerInstall } from "./routes/postRunnerInstall.js";
import { postRunnerReinstall } from "./routes/postRunnerReinstall.js";

const ROUTE_TABLE = {
    "GET /api/info": getInfo,
    "GET /api/tree": getTree,
    "GET /api/file": getFile,
    "POST /api/folder": postFolder,
    "POST /api/file": postFile,
    "POST /api/app": postApp,
    "POST /api/routes": postRoutes,
    "POST /api/endpoints": postEndpoints,
    "POST /api/package": postPackage,
    "PUT /api/file": putFile,
    "DELETE /api/file": handleDeleteFile,
    "GET /api/runner/status": handleGetRunnerStatus,
    "POST /api/runner/start": postRunnerStart,
    "POST /api/runner/stop": postRunnerStop,
    "POST /api/runner/fetch": postRunnerFetch,
    "GET /api/runner/deps": handleGetRunnerDeps,
    "POST /api/runner/install": postRunnerInstall,
    "POST /api/runner/reinstall": postRunnerReinstall
};

/**
 * Creates a request handler mapping HTTP method + path to single-purpose route modules.
 */
export function createRouter({ rootDir, publicDir }) {
    return (req, res) => {
        const reqUrl = new URL(req.url ?? "/", "http://localhost");
        const key = `${req.method} ${reqUrl.pathname}`;
        const handler = ROUTE_TABLE[key];

        if (handler) {
            handler(req, res, { rootDir, reqUrl });
            return;
        }

        if (req.method === "GET") {
            serveStatic(publicDir, reqUrl.pathname, res);
            return;
        }

        sendJson(res, 405, { error: "Method not allowed" });
    };
}
