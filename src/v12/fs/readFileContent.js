import fs from "node:fs";
import { resolveSafePath } from "./resolveSafePath.js";

/**
 * Safely reads a UTF-8 file strictly inside rootDir.
 */
export function readFileContent(rootDir, relPath) {
    const { absPath, relPath: normalizedRel } = resolveSafePath(rootDir, relPath);
    if (!fs.existsSync(absPath)) {
        throw new Error(`File not found: ${normalizedRel}`);
    }
    if (!fs.statSync(absPath).isFile()) {
        throw new Error(`Path is not a file: ${normalizedRel}`);
    }
    return {
        path: normalizedRel,
        content: fs.readFileSync(absPath, "utf8")
    };
}
