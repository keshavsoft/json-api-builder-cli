import { runnerState } from "./state.js";

export function getRunnerStatus() {
    const running = Boolean(runnerState.child && runnerState.child.exitCode === null && !runnerState.child.killed);
    return {
        running,
        port: runnerState.port,
        url: `http://localhost:${runnerState.port}`,
        pid: running ? runnerState.child.pid : null,
        logs: runnerState.logs.slice(-80)
    };
}
