import { sendJson } from "../http/sendJson.js";
import { checkDeps } from "../runner/checkDeps.js";

export function handleGetRunnerDeps(_req, res, { rootDir }) {
    try {
        const result = checkDeps({ rootDir });
        sendJson(res, 200, result);
    } catch (err) {
        sendJson(res, 500, { ok: false, error: err.message });
    }
}
