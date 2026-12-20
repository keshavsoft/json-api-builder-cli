import path from "node:path";

/**
 * Resolves a relative path strictly inside rootDir to prevent path traversal.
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
