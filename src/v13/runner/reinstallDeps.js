import fs from "node:fs";
import path from "node:path";
import { appendRunnerLog } from "./state.js";
import { installDeps } from "./installDeps.js";

/**
 * Deletes node_modules inside rootDir (if present) and runs a fresh `npm install`.
 */
export async function reinstallDeps({ rootDir }) {
    const nodeModulesDir = path.join(rootDir, "node_modules");
    if (fs.existsSync(nodeModulesDir)) {
        appendRunnerLog("system", "Removing node_modules...");
        fs.rmSync(nodeModulesDir, { recursive: true, force: true });
        appendRunnerLog("system", "node_modules removed.");
    } else {
        appendRunnerLog("system", "No existing node_modules folder to remove.");
    }
    return installDeps({ rootDir });
}
