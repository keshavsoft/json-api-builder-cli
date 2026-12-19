import fs from "node:fs";
import path from "node:path";

/**
 * Resolves a relative path strictly inside rootDir to prevent path traversal.
 *
 * @param {string} rootDir
 * @param {string} relPath
 * @returns {{ absPath: string, relPath: string }}
 */
export function resolveSafePath(rootDir, relPath) {
    if (typeof relPath !== "string" || !relPath.trim()) {
        throw new Error("Path is required.");
    }

    const resolvedRoot = path.resolve(rootDir);
    const cleaned = relPath.trim().replaceAll("\\", "/").replace(/^\/+/, "");
    const absPath = path.resolve(resolvedRoot, cleaned);

    if (absPath !== resolvedRoot && !absPath.startsWith(resolvedRoot + path.sep)) {
        throw new Error("Path escapes project root.");
    }

    const normalizedRel = path.relative(resolvedRoot, absPath).replaceAll("\\", "/");
    if (!normalizedRel) {
        throw new Error("Cannot target the root directory directly.");
    }

    return { absPath, relPath: normalizedRel };
}

/**
 * Creates a directory recursively inside rootDir.
 */
export function createFolder(rootDir, relPath) {
    const { absPath, relPath: normalizedRel } = resolveSafePath(rootDir, relPath);
    const existed = fs.existsSync(absPath);
    fs.mkdirSync(absPath, { recursive: true });
    return { path: normalizedRel, created: !existed };
}

/**
 * Creates a file inside rootDir without overwriting existing files.
 */
export function createFile(rootDir, relPath, content = "") {
    const { absPath, relPath: normalizedRel } = resolveSafePath(rootDir, relPath);
    const existed = fs.existsSync(absPath);
    if (!existed) {
        fs.mkdirSync(path.dirname(absPath), { recursive: true });
        fs.writeFileSync(absPath, content, "utf8");
    }
    return { path: normalizedRel, created: !existed };
}
