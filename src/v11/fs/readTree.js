import fs from "node:fs";
import path from "node:path";

const DEFAULT_IGNORED = new Set([
    "node_modules",
    ".git",
    ".DS_Store",
    "Thumbs.db"
]);

/**
 * Recursively reads a directory into the KeshavSoft `tree.json` shape.
 */
export function readTree(rootDir, options = {}) {
    const resolvedRoot = path.resolve(rootDir);
    const ignored = options.ignored ?? DEFAULT_IGNORED;
    const getFileValue = options.getFileValue ?? (() => "");

    function walk(currentPath) {
        const entries = fs.readdirSync(currentPath, { withFileTypes: true });
        const folders = entries.filter((e) => !ignored.has(e.name) && e.isDirectory());
        const files = entries.filter((e) => !ignored.has(e.name) && e.isFile());

        folders.sort((a, b) => a.name.localeCompare(b.name));
        files.sort((a, b) => a.name.localeCompare(b.name));

        const node = {};
        for (const folder of folders) {
            node[folder.name] = walk(path.join(currentPath, folder.name));
        }
        for (const file of files) {
            const fullPath = path.join(currentPath, file.name);
            const relPath = path.relative(resolvedRoot, fullPath).replaceAll("\\", "/");
            node[file.name] = getFileValue(file.name, relPath);
        }
        return node;
    }

    return walk(resolvedRoot);
}
