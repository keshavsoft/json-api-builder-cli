import { hookRouteIntoParent } from "../codegen/hookRouteIntoParent.js";
import { createFile } from "../fs/createFile.js";
import { readTree } from "../fs/readTree.js";
import { readJsonBody } from "../http/readJsonBody.js";
import { sendJson } from "../http/sendJson.js";

const SIMPLE_ENDPOINT_STARTER = [
    'import { Hono } from "hono";',
    "",
    "const hono = new Hono();",
    "",
    'hono.get("/", (c) => c.json({ ok: true }));',
    "",
    "export default hono;"
].join("\n");

/**
 * Handles POST /api/endpoints
 */
export function postEndpoints(req, res, { rootDir }) {
    readJsonBody(req)
        .then((body) => {
            const folderPath = typeof body.path === "string" ? body.path.trim().replace(/^\/+|\/+$/g, "") : "";
            if (!folderPath) {
                throw new Error("Select a folder before creating endpoints.js.");
            }
            const relFilePath = `${folderPath}/endpoints.js`;
            const result = createFile(rootDir, relFilePath, SIMPLE_ENDPOINT_STARTER);
            const hook = hookRouteIntoParent(rootDir, folderPath, "endpoints.js");
            sendJson(res, 200, {
                ok: true,
                ...result,
                source: "simple",
                hook,
                tree: readTree(rootDir)
            });
        })
        .catch((err) => {
            sendJson(res, 400, { ok: false, error: err.message });
        });
}
