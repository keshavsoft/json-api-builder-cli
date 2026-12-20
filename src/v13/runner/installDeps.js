import { spawn } from "node:child_process";
import { appendRunnerLog } from "./state.js";

/**
 * Runs `npm install` inside rootDir and streams output into the Runner log buffer.
 */
export function installDeps({ rootDir }) {
    return new Promise((resolve) => {
        const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
        appendRunnerLog("system", "Running: npm install");

        const child = spawn(npmCmd, ["install"], {
            cwd: rootDir,
            shell: process.platform === "win32"
        });

        let output = "";

        child.stdout.on("data", (chunk) => {
            const text = chunk.toString();
            output += text;
            for (const line of text.split(/\r?\n/)) {
                if (line.trim()) appendRunnerLog("npm", line);
            }
        });

        child.stderr.on("data", (chunk) => {
            const text = chunk.toString();
            output += text;
            for (const line of text.split(/\r?\n/)) {
                if (line.trim()) appendRunnerLog("stderr", line);
            }
        });

        child.on("error", (err) => {
            appendRunnerLog("stderr", `npm install failed: ${err.message}`);
            resolve({ ok: false, exitCode: -1, error: err.message, output });
        });

        child.on("close", (code) => {
            if (code === 0) {
                appendRunnerLog("system", "npm install completed successfully.");
            } else {
                appendRunnerLog("stderr", `npm install exited with code ${code}.`);
            }
            resolve({ ok: code === 0, exitCode: code, output });
        });
    });
}
