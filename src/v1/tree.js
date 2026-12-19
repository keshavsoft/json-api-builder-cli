import fs from "node:fs";
import path from "node:path";

const DEFAULT_IGNORED = new Set([
    "node_modules",
    ".git",
    ".DS_Store",
    "Thumbs.db"
]);

/**
 * Recursively reads a directory into a JSON-serializable tree.
 *
 * @param {string} rootDir - Absolute path passed from process.cwd() (or caller).
 * @param {object} [options]
 * @param {Set<string>} [options.ignored] - Directory/file names to skip.
 * @returns {{ name: string, path: string, type: "directory", children: Array<object> }}
 */
export function readTree(rootDir, options = {}) {
    const resolvedRoot = path.resolve(rootDir);
    const ignored = options.ignored ?? DEFAULT_IGNORED;

    function walk(currentPath) {
        const name = path.basename(currentPath);
        const relPath = path.relative(resolvedRoot, currentPath).replaceAll("\\", "/");
        const entries = fs.readdirSync(currentPath, { withFileTypes: true });

        const children = [];
        for (const entry of entries) {
            if (ignored.has(entry.name)) {
                continue;
            }
            const entryPath = path.join(currentPath, entry.name);
            const entryRelPath = path.relative(resolvedRoot, entryPath).replaceAll("\\", "/");

            if (entry.isDirectory()) {
                children.push(walk(entryPath));
            } else if (entry.isFile()) {
                children.push({
                    name: entry.name,
                    path: entryRelPath,
                    type: "file"
                });
            }
        }

        children.sort((a, b) => {
            if (a.type !== b.type) {
                return a.type === "directory" ? -1 : 1;
            }
            return a.name.localeCompare(b.name);
        });

        return {
            name: name || resolvedRoot,
            path: relPath || ".",
            type: "directory",
            children
        };
    }

    return walk(resolvedRoot);
}
