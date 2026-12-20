import MonacoEditor from "../../monaco/MonacoEditor.js";
import { FIXED_ENDPOINTS } from "./catalog/fixedEndpoints.js";
import { getRunnerStatus } from "./api/getRunnerStatus.js";
import { startRunner } from "./api/startRunner.js";
import { stopRunner } from "./api/stopRunner.js";
import { fetchEndpoint } from "./api/fetchEndpoint.js";

const localEvents = [];
let editor = null;
let pollTimer = null;

function formatLogs(serverLogs = []) {
    const merged = [
        ...serverLogs.map((l) => `[${l.time}] [${l.source}] ${l.message}`),
        ...localEvents
    ];
    return merged.length ? merged.join("\n") : "No logs yet.";
}

function renderStatus(status) {
    const pill = document.getElementById("runnerStatusPillId");
    const startBtn = document.getElementById("startServerBtnId");
    const stopBtn = document.getElementById("stopServerBtnId");
    const logEl = document.getElementById("runnerLogId");
    const footerUrl = document.getElementById("responseFooterUrlId");

    if (pill) {
        pill.textContent = status.running ? `:${status.port} Running` : "Stopped";
        pill.className = `status-pill ${status.running ? "running" : "stopped"}`;
    }
    if (startBtn) startBtn.hidden = status.running;
    if (stopBtn) stopBtn.hidden = !status.running;
    if (footerUrl) footerUrl.textContent = status.url || "http://localhost:3001";
    if (logEl) {
        logEl.textContent = formatLogs(status.logs);
        logEl.scrollTop = logEl.scrollHeight;
    }
}

async function refreshStatus() {
    try {
        renderStatus(await getRunnerStatus());
    } catch (err) {
        localEvents.push(`[error] ${err.message}`);
    }
}

function populateEndpoints() {
    const select = document.getElementById("endpointSelectId");
    if (!select) return;
    const options = FIXED_ENDPOINTS.map((item) => {
        const opt = document.createElement("option");
        opt.value = item.path;
        opt.textContent = item.label;
        return opt;
    });
    select.replaceChildren(...options);
}

function bindChannel() {
    if (typeof BroadcastChannel === "undefined") return;
    const channel = new BroadcastChannel("json-api-builder-cli");
    channel.addEventListener("message", (event) => {
        const msg = event.data || {};
        localEvents.push(`[${msg.time || new Date().toLocaleTimeString()}] [builder] ${msg.type}: ${msg.path || ""}`);
        refreshStatus();
    });
}

async function boot() {
    populateEndpoints();
    editor = new MonacoEditor({
        elementId: "responseEditorId",
        language: "json",
        value: "{}"
    });
    await editor.initialize();

    document.getElementById("startServerBtnId")?.addEventListener("click", async () => {
        try {
            const status = await startRunner(3001);
            renderStatus(status);
        } catch (err) {
            localEvents.push(`[error] Start failed: ${err.message}`);
            renderStatus(await getRunnerStatus());
        }
    });

    document.getElementById("stopServerBtnId")?.addEventListener("click", async () => {
        try {
            renderStatus(await stopRunner());
        } catch (err) {
            localEvents.push(`[error] Stop failed: ${err.message}`);
        }
    });

    document.getElementById("clearLogBtnId")?.addEventListener("click", () => {
        localEvents.length = 0;
        const logEl = document.getElementById("runnerLogId");
        if (logEl) logEl.textContent = "Cleared local events.";
    });

    document.getElementById("showEndpointBtnId")?.addEventListener("click", async () => {
        const routePath = document.getElementById("endpointSelectId")?.value || "/";
        const headerEl = document.getElementById("responseHeaderId");
        const metaEl = document.getElementById("responseMetaId");
        const statsEl = document.getElementById("responseFooterStatsId");

        if (headerEl) headerEl.textContent = `Fetching ${routePath}...`;
        const result = await fetchEndpoint(routePath);

        if (result.isJson) {
            editor.setLanguage("json");
            editor.setValue(JSON.stringify(result.body, null, 2));
        } else {
            editor.setLanguage("plaintext");
            editor.setValue(typeof result.body === "string" ? result.body : JSON.stringify(result, null, 2));
        }

        if (headerEl) headerEl.textContent = `GET ${routePath}`;
        if (metaEl) metaEl.textContent = result.status ? `${result.status} · ${result.durationMs} ms` : "Failed";
        if (statsEl) statsEl.textContent = result.isJson ? "json" : "text";
        localEvents.push(`[${new Date().toLocaleTimeString()}] [fetch] GET ${routePath} → ${result.status || "ERR"} (${result.durationMs ?? 0} ms)`);
        refreshStatus();
    });

    bindChannel();
    await refreshStatus();

    const depsPill = document.getElementById("depsStatusPillId");
    async function refreshDeps() {
        try {
            const res = await fetch("/api/runner/deps");
            const data = await res.json();
            if (!depsPill) return;
            if (!data.hasPackageJson) {
                depsPill.textContent = "deps: no package.json";
                depsPill.className = "status-pill stopped";
            } else if (data.ok) {
                depsPill.textContent = `deps: OK (${data.installed.length}/${data.total})`;
                depsPill.className = "status-pill running";
            } else {
                depsPill.textContent = `deps: missing ${data.missing.length}`;
                depsPill.className = "status-pill stopped";
            }
            return data;
        } catch (err) {
            localEvents.push(`[error] deps check failed: ${err.message}`);
        }
    }

    document.getElementById("checkDepsBtnId")?.addEventListener("click", async () => {
        const data = await refreshDeps();
        if (data?.missing?.length) {
            localEvents.push(`[deps] Missing: ${data.missing.join(", ")}`);
        } else if (data?.ok) {
            localEvents.push(`[deps] All ${data.total} packages are installed.`);
        }
        refreshStatus();
    });

    document.getElementById("npmInstallBtnId")?.addEventListener("click", async () => {
        const btn = document.getElementById("npmInstallBtnId");
        if (btn) btn.disabled = true;
        localEvents.push(`[npm] Starting npm install...`);
        refreshStatus();
        try {
            await fetch("/api/runner/install", { method: "POST" });
            await refreshDeps();
        } finally {
            if (btn) btn.disabled = false;
            refreshStatus();
        }
    });

    document.getElementById("npmReinstallBtnId")?.addEventListener("click", async () => {
        if (!confirm("Delete node_modules and run a fresh npm install?")) return;
        const btn = document.getElementById("npmReinstallBtnId");
        if (btn) btn.disabled = true;
        localEvents.push(`[npm] Reinstalling node_modules...`);
        refreshStatus();
        try {
            await fetch("/api/runner/reinstall", { method: "POST" });
            await refreshDeps();
        } finally {
            if (btn) btn.disabled = false;
            refreshStatus();
        }
    });

    await refreshDeps();
    pollTimer = window.setInterval(refreshStatus, 2000);
    window.addEventListener("beforeunload", () => window.clearInterval(pollTimer));
}

boot();
