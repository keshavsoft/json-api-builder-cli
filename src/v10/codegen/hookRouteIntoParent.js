import fs from "node:fs";
import path from "node:path";
import { parse } from "acorn";
import { buildImportNode } from "./buildImportNode.js";
import { buildMountNode } from "./buildMountNode.js";
import { toLocalName } from "./toLocalName.js";
import { hasImportForSource } from "./hasImportForSource.js";
import { buildBlankLines } from "./buildBlankLines.js";
import { renderTemplate } from "./renderTemplate.js";

/**
 * Hooks `<folder>/routes.js` or `<folder>/endpoints.js` into its parent file
 * using `simple` snippets (`app.route(...)` for `app.js`, `hono.route(...)` for `routes.js`).
 */
export function hookRouteIntoParent(rootDir, folderRelPath, targetFile = "routes.js") {
    const parts = folderRelPath.split("/").filter(Boolean);
    if (parts.length === 0) {
        return { hooked: false, reason: "No folder path provided." };
    }

    const segment = parts[parts.length - 1];
    const parentParts = parts.slice(0, -1);
    const isTopLevel = parentParts.length === 0;

    const parentRelPath = isTopLevel ? "app.js" : `${parentParts.join("/")}/routes.js`;
    const parentAbsPath = path.resolve(rootDir, parentRelPath);

    if (!fs.existsSync(parentAbsPath)) {
        return { hooked: false, parent: parentRelPath, reason: `${parentRelPath} does not exist yet.` };
    }

    const instanceName = isTopLevel ? "app" : "hono";
    const importPath = `./${segment}/${targetFile}`;
    const routePath = `/${segment}`;
    const suffix = targetFile === "endpoints.js" ? "Endpoints" : "Routes";
    const localName = toLocalName(segment, suffix);

    const source = fs.readFileSync(parentAbsPath, "utf8");
    const ast = parse(source, { ecmaVersion: "latest", sourceType: "module" });

    if (hasImportForSource(ast, importPath)) {
        return { hooked: false, parent: parentRelPath, reason: `Already hooked (${importPath}).` };
    }

    const importNode = buildImportNode(localName, importPath);
    const mountNode = buildMountNode(instanceName, routePath, localName);

    let lastImportIdx = -1;
    for (let i = 0; i < ast.body.length; i++) {
        if (ast.body[i].type === "ImportDeclaration") {
            lastImportIdx = i;
        }
    }
    ast.body.splice(lastImportIdx + 1, 0, importNode);

    const exportIdx = ast.body.findIndex((stmt) => stmt.type === "ExportDefaultDeclaration");
    if (exportIdx !== -1) {
        ast.body.splice(exportIdx, 0, mountNode);
    } else {
        ast.body.push(mountNode);
    }

    const rendered = renderTemplate(ast, {
        indent: "  ",
        lineEnd: "\n",
        leadingBlankLines: 0,
        trailingNewline: false,
        blankLinesBefore: buildBlankLines(ast)
    });

    fs.writeFileSync(parentAbsPath, rendered, "utf8");
    return { hooked: true, parent: parentRelPath, localName, importPath, routePath, flavor: "simple" };
}
