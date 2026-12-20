import { getRunnerStatus } from "../runner/getRunnerStatus.js";
import { sendJson } from "../http/sendJson.js";

export function handleGetRunnerStatus(_req, res) {
    sendJson(res, 200, { ok: true, ...getRunnerStatus() });
}
