import { proxyFetch } from "../runner/proxyFetch.js";
import { readJsonBody } from "../http/readJsonBody.js";
import { sendJson } from "../http/sendJson.js";

export function postRunnerFetch(req, res) {
    readJsonBody(req)
        .then(async (body) => {
            const routePath = typeof body.path === "string" && body.path.trim() ? body.path.trim() : "/";
            const result = await proxyFetch(routePath);
            sendJson(res, 200, result);
        })
        .catch((err) => {
            sendJson(res, 502, { ok: false, error: err.message });
        });
}
