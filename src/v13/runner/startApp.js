import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { runnerState, appendRunnerLog, ensureExitCleanup } from "./state.js";
import { getRunnerStatus } from "./getRunnerStatus.js";

export function startApp(rootDir, port = 3001) {
    ensureExitCleanup();

    const current = getRunnerStatus();
    if (current.running) {
        return { started: false, reason: "Server is already running.", ...current };
    }

    const entryPath = path.resolve(rootDir, "app.js");
    if (!fs.existsSync(entryPath)) {
        throw new Error("app.js does not exist in the workspace yet.");
    }

    runnerState.port = Number(port) || 3001;
    runnerState.rootDir = path.resolve(rootDir);
    runnerState.logs = [];

    appendRunnerLog("system", `Starting: node app.js (PORT=${runnerState.port})`);

    const child = spawn(process.execPath, ["app.js"], {
        cwd: runnerState.rootDir,
        env: { ...process.env, PORT: String(runnerState.port) },
        stdio: ["ignore", "pipe", "pipe"]
    });

    runnerState.child = child;

    child.stdout.on("data", (chunk) => {
        for (const line of String(chunk).split(/\r?\n/)) {
            appendRunnerLog("stdout", line);
        }
    });

    child.stderr.on("data", (chunk) => {
        for (const line of String(chunk).split(/\r?\n/)) {
            appendRunnerLog("stderr", line);
        }
    });

    child.on("error", (err) => {
        appendRunnerLog("error", err.message);
        runnerState.child = null;
    });

    child.on("exit", (code, signal) => {
        appendRunnerLog("system", `Process exited (code=${code ?? "null"}, signal=${signal ?? "none"})`);
        if (runnerState.child === child) {
            runnerState.child = null;
        }
    });

    return { started: true, ...getRunnerStatus() };
}
