import { stopApp } from "../runner/stopApp.js";
import { sendJson } from "../http/sendJson.js";

export function postRunnerStop(_req, res) {
    try {
        const result = stopApp();
        sendJson(res, 200, { ok: true, ...result });
    } catch (err) {
        sendJson(res, 400, { ok: false, error: err.message });
    }
}
