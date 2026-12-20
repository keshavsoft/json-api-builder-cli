import { getRunnerStatus } from "./getRunnerStatus.js";

export async function proxyFetch(routePath = "/") {
    const status = getRunnerStatus();
    const normalized = routePath.startsWith("/") ? routePath : `/${routePath}`;
    const targetUrl = `${status.url}${normalized}`;

    const startedAt = Date.now();
    const response = await fetch(targetUrl);
    const durationMs = Date.now() - startedAt;
    const contentType = response.headers.get("content-type") || "";
    const rawText = await response.text();

    let body = rawText;
    let isJson = false;
    if (contentType.includes("application/json")) {
        try {
            body = JSON.parse(rawText);
            isJson = true;
        } catch {
            body = rawText;
        }
    }

    return {
        ok: response.ok,
        status: response.status,
        durationMs,
        url: targetUrl,
        contentType,
        isJson,
        body
    };
}
