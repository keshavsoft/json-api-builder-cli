import { sendJson } from "../http/sendJson.js";
import { reinstallDeps } from "../runner/reinstallDeps.js";

export async function postRunnerReinstall(_req, res, { rootDir }) {
    try {
        const result = await reinstallDeps({ rootDir });
        sendJson(res, result.ok ? 200 : 500, result);
    } catch (err) {
        sendJson(res, 500, { ok: false, error: err.message });
    }
}
