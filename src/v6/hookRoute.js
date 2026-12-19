import fs from "node:fs";
import path from "node:path";
import { parse } from "acorn";
import { renderTemplate } from "./renderTemplate.js";

/**
 * Exact `simple` v2 ESTree snippet nodes (no `(input)` argument):
 * - import: `import __LOCAL_NAME__ from "__IMPORT_PATH__";`
 * - app mount: `app.route("__ROUTE_PATH__", __LOCAL_NAME__);`
 * - routes mount: `hono.route("__ROUTE_PATH__", __LOCAL_NAME__);`
 */
function buildImportNode(localName, importPath) {
    return {
        type: "ImportDeclaration",
        specifiers: [
            {
                type: "ImportDefaultSpecifier",
                local: { type: "Identifier", name: localName }
            }
        ],
        source: { type: "Literal", value: importPath, raw: JSON.stringify(importPath) }
    };
}

function buildMountNode(instanceName, routePath, localName) {
    return {
        type: "ExpressionStatement",
        expression: {
            type: "CallExpression",
            callee: {
                type: "MemberExpression",
                computed: false,
                object: { type: "Identifier", name: instanceName },
                property: { type: "Identifier", name: "route" }
            },
            arguments: [
                { type: "Literal", value: routePath, raw: JSON.stringify(routePath) },
                { type: "Identifier", name: localName }
            ],
            optional: false
        }
    };
}

function toLocalName(segment) {
    const cleaned = segment
        .replace(/[^a-zA-Z0-9]+/g, " ")
        .trim()
        .split(/\s+/)
        .map((part, idx) =>
            idx === 0
                ? part.toLowerCase()
                : part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
        )
        .join("");
    return cleaned ? `${cleaned}Routes` : "subRoutes";
}

function hasImportForSource(ast, importPath) {
    return ast.body.some(
        (stmt) => stmt.type === "ImportDeclaration" && stmt.source?.value === importPath
    );
}

function buildBlankLines(ast) {
    return ast.body.map((stmt, idx) => {
        if (idx === 0) return 0;
        const prev = ast.body[idx - 1];
        if (prev.type === "ImportDeclaration" && stmt.type === "ImportDeclaration") {
            return 0;
        }
        if (stmt.type === "ExportDefaultDeclaration") {
            return 1;
        }
        if (prev.type === "ImportDeclaration" && stmt.type !== "ImportDeclaration") {
            return 1;
        }
        if (prev.type !== stmt.type) {
            return 1;
        }
        return 0;
    });
}

/**
 * Hooks a newly created `<folder>/routes.js` into its parent using `simple` snippets:
 * - Top-level folder (`api`) → hooks into `app.js` with `app.route("/api", apiRoutes);`
 * - Nested folder (`api/v1`) → hooks into `api/routes.js` with `hono.route("/v1", v1Routes);`
 */
export function hookRouteIntoParent(rootDir, folderRelPath) {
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
    const importPath = `./${segment}/routes.js`;
    const routePath = `/${segment}`;
    const localName = toLocalName(segment);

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
    return {
        hooked: true,
        parent: parentRelPath,
        localName,
        importPath,
        routePath,
        flavor: "simple"
    };
}
