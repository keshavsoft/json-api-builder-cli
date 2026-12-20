import templatesPackage from "json-api-builder-input-templates";
import { renderTemplate } from "../codegen/renderTemplate.js";
import { hookRouteIntoParent } from "../codegen/hookRouteIntoParent.js";
import { createFile } from "../fs/createFile.js";
import { readTree } from "../fs/readTree.js";
import { readJsonBody } from "../http/readJsonBody.js";
import { sendJson } from "../http/sendJson.js";

const { templates, layouts } = templatesPackage;

/**
 * Handles POST /api/routes
 */
export function postRoutes(req, res, { rootDir }) {
    readJsonBody(req)
        .then((body) => {
            const folderPath = typeof body.path === "string" ? body.path.trim().replace(/^\/+|\/+$/g, "") : "";
            if (!folderPath) {
                throw new Error("Select a folder before creating routes.js.");
            }
            const relFilePath = `${folderPath}/routes.js`;
            const routesCode = renderTemplate(templates.routes.simple, layouts.routes.simple);
            const result = createFile(rootDir, relFilePath, routesCode);
            const hook = hookRouteIntoParent(rootDir, folderPath, "routes.js");
            sendJson(res, 200, {
                ok: true,
                ...result,
                source: "templates.routes.simple",
                hook,
                tree: readTree(rootDir)
            });
        })
        .catch((err) => {
            sendJson(res, 400, { ok: false, error: err.message });
        });
}
