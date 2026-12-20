import fs from "node:fs";
import path from "node:path";
import { resolveSafePath } from "./resolveSafePath.js";

/**
 * Safely writes UTF-8 content to a file strictly inside rootDir (refuses directories).
 */
export function writeFileContent(rootDir, relPath, content = "") {
    const { absPath, relPath: normalizedRel } = resolveSafePath(rootDir, relPath);
    if (fs.existsSync(absPath) && fs.statSync(absPath).isDirectory()) {
        throw new Error(`Refused to overwrite directory: ${normalizedRel}`);
    }
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, String(content), "utf8");
    return { path: normalizedRel, saved: true };
}
