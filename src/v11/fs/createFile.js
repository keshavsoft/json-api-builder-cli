import fs from "node:fs";
import path from "node:path";
import { resolveSafePath } from "./resolveSafePath.js";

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
