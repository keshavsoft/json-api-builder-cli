import { runnerState, appendRunnerLog } from "./state.js";
import { getRunnerStatus } from "./getRunnerStatus.js";

export function stopApp() {
    if (!runnerState.child) {
        return { stopped: false, reason: "Server is not running.", ...getRunnerStatus() };
    }
    const child = runnerState.child;
    appendRunnerLog("system", `Stopping server (pid=${child.pid})...`);
    child.kill();
    runnerState.child = null;
    return { stopped: true, ...getRunnerStatus() };
}
