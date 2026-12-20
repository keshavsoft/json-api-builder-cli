import templatesPackage from "json-api-builder-input-templates";
import { renderTemplate } from "../codegen/renderTemplate.js";
import { createFile } from "../fs/createFile.js";
import { readTree } from "../fs/readTree.js";
import { sendJson } from "../http/sendJson.js";

const { templates, layouts } = templatesPackage;

/**
 * Handles POST /api/app
 */
export function postApp(_req, res, { rootDir }) {
    try {
        const appCode = renderTemplate(templates.app.simple, layouts.app.simple);
        const result = createFile(rootDir, "app.js", appCode);
        sendJson(res, 200, {
            ok: true,
            ...result,
            source: "templates.app.simple",
            tree: readTree(rootDir)
        });
    } catch (err) {
        sendJson(res, 400, { ok: false, error: err.message });
    }
}
