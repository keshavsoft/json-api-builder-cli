const MAX_LOGS = 200;

export const runnerState = {
    child: null,
    port: 3001,
    rootDir: "",
    logs: [],
    exitHooked: false
};

export function appendRunnerLog(source, message) {
    const line = String(message ?? "").trimEnd();
    if (!line) return;
    runnerState.logs.push({
        time: new Date().toLocaleTimeString(),
        source,
        message: line
    });
    if (runnerState.logs.length > MAX_LOGS) {
        runnerState.logs.splice(0, runnerState.logs.length - MAX_LOGS);
    }
}

export function ensureExitCleanup() {
    if (runnerState.exitHooked) return;
    runnerState.exitHooked = true;
    process.on("exit", () => {
        if (runnerState.child && !runnerState.child.killed) {
            runnerState.child.kill();
        }
    });
}
