import fs from "node:fs";
import path from "node:path";

const DEFAULT_IGNORED = new Set([
    "node_modules",
    ".git",
    ".DS_Store",
    "Thumbs.db"
]);

/**
 * Recursively reads a directory into the KeshavSoft `tree.json` shape:
 * - Non-terminal (object) nodes represent folders.
 * - Leaf (string) nodes represent files.
 *
 * Directly compatible with `json-traversal-core`,
 * `json-api-builder-create-folders`, and `json-api-builder-create-files`.
 *
 * @param {string} rootDir - Absolute path passed from process.cwd() (or caller).
 * @param {object} [options]
 * @param {Set<string>} [options.ignored] - Directory/file names to skip.
 * @param {(fileName: string, relPath: string) => string} [options.getFileValue] - Leaf string producer.
 * @returns {Record<string, any>}
 */
export function readTree(rootDir, options = {}) {
    const resolvedRoot = path.resolve(rootDir);
    const ignored = options.ignored ?? DEFAULT_IGNORED;
    const getFileValue = options.getFileValue ?? (() => "");

    function walk(currentPath) {
        const entries = fs.readdirSync(currentPath, { withFileTypes: true });
        const folders = [];
        const files = [];

        for (const entry of entries) {
            if (ignored.has(entry.name)) {
                continue;
            }
            if (entry.isDirectory()) {
                folders.push(entry);
            } else if (entry.isFile()) {
                files.push(entry);
            }
        }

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
