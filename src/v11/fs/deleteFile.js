import fs from "node:fs";
import { resolveSafePath } from "./resolveSafePath.js";

/**
 * Safely deletes a single file strictly inside rootDir (refuses directories).
 */
export function deleteFile(rootDir, relPath) {
    const { absPath, relPath: normalizedRel } = resolveSafePath(rootDir, relPath);
    if (!fs.existsSync(absPath)) {
        throw new Error(`File not found: ${normalizedRel}`);
    }
    if (!fs.statSync(absPath).isFile()) {
        throw new Error(`Refused to delete non-file path: ${normalizedRel}`);
    }
    fs.unlinkSync(absPath);
    return { path: normalizedRel, deleted: true };
}
