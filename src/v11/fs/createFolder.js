import fs from "node:fs";
import { resolveSafePath } from "./resolveSafePath.js";

/**
 * Creates a directory recursively inside rootDir.
 */
export function createFolder(rootDir, relPath) {
    const { absPath, relPath: normalizedRel } = resolveSafePath(rootDir, relPath);
    const existed = fs.existsSync(absPath);
    fs.mkdirSync(absPath, { recursive: true });
    return { path: normalizedRel, created: !existed };
}
