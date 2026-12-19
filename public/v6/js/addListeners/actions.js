const state = {
    editors: null,
    selectedFolder: "",
    treeJson: {}
};

const getNodeAtPath = (treeJson, relPath) => {
    if (!relPath) return treeJson;
    let current = treeJson;
    for (const part of relPath.split("/").filter(Boolean)) {
        if (!current || typeof current !== "object" || Array.isArray(current)) {
            return null;
        }
        current = current[part];
    }
    return current;
};

const setStatus = (message) => {
    const el = document.getElementById("statusTextId");
    if (el) {
        el.textContent = message;
    }
};

const setSelectedFolder = (relPath) => {
    state.selectedFolder = relPath || "";
    const targetEl = document.getElementById("selectedPathId");
    if (targetEl) {
        targetEl.textContent = state.selectedFolder || ".";
    }
};

const renderExplorerTree = (treeJson) => {
    const container = document.getElementById("explorerTreeId");
    if (!container) return;

    const rows = [];

    const makeRow = ({ label, relPath, type, depth }) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tree-node";
        btn.dataset.path = relPath;
        btn.dataset.type = type;
        btn.style.paddingLeft = `${12 + depth * 16}px`;

        if (type === "file") {
            btn.classList.add("is-file");
        } else if (relPath === state.selectedFolder) {
            btn.classList.add("selected");
        }

const getNodeIcon = (label, type) => {
    if (type === "directory") return "📁";
    if (label === "app.js") return "🚀";
    if (label === "routes.js") return "🔀";
    if (label === "endpoints.js" || label === "end-points.js") return "⚡";
    return "📄";
};

        const icon = document.createElement("span");
        icon.className = "tree-icon";
        icon.textContent = getNodeIcon(label, type);

        const text = document.createElement("span");
        text.textContent = label;

        btn.append(icon, text);
        return btn;
    };

    rows.push(makeRow({ label: ". (root)", relPath: "", type: "directory", depth: 0 }));

    const walk = (node, prefix, depth) => {
        for (const [name, value] of Object.entries(node)) {
            const relPath = prefix ? `${prefix}/${name}` : name;
            const isDir = value !== null && typeof value === "object" && !Array.isArray(value);
            rows.push(makeRow({ label: name, relPath, type: isDir ? "directory" : "file", depth }));
            if (isDir) {
                walk(value, relPath, depth + 1);
            }
        }
    };

    walk(treeJson, "", 1);
    container.replaceChildren(...rows);
};

const syncContextButtons = (treeJson = state.treeJson) => {
    const appBtn = document.getElementById("createAppButtonId");
    const routesBtn = document.getElementById("createRoutesButtonId");
    const endpointsBtn = document.getElementById("createEndpointsButtonId");

    const isRoot = !state.selectedFolder;

    if (appBtn) {
        const hasApp = Object.prototype.hasOwnProperty.call(treeJson ?? {}, "app.js");
        appBtn.hidden = !isRoot || hasApp;
    }

    if (isRoot) {
        if (routesBtn) routesBtn.hidden = true;
        if (endpointsBtn) endpointsBtn.hidden = true;
    } else {
        const folderNode = getNodeAtPath(treeJson ?? {}, state.selectedFolder);
        const isObj = folderNode !== null && typeof folderNode === "object";
        const hasRoutes = isObj && Object.prototype.hasOwnProperty.call(folderNode, "routes.js");
        const hasEndpoints = isObj && (
            Object.prototype.hasOwnProperty.call(folderNode, "endpoints.js") ||
            Object.prototype.hasOwnProperty.call(folderNode, "end-points.js")
        );
        if (routesBtn) routesBtn.hidden = hasRoutes;
        if (endpointsBtn) endpointsBtn.hidden = hasEndpoints;
    }
};

const applyTree = (treeJson) => {
    state.treeJson = treeJson ?? {};
    state.editors.tree.setValue(JSON.stringify(state.treeJson, null, 2));
    renderExplorerTree(state.treeJson);
    syncContextButtons(state.treeJson);
};

const setContext = ({ editors, treeJson }) => {
    state.editors = editors;
    state.treeJson = treeJson ?? {};
    setSelectedFolder("");
    renderExplorerTree(state.treeJson);
    syncContextButtons(state.treeJson);
};

const createAppAction = async () => {
    try {
        const response = await fetch("/api/app", { method: "POST" });
        const data = await response.json();
        if (!response.ok || !data.ok) {
            throw new Error(data.error || `HTTP ${response.status}`);
        }
        applyTree(data.tree);
        setStatus(`${data.created ? "Created" : "Already exists"}: app.js (${data.source || "simple"})`);
    } catch (err) {
        setStatus(`Create app.js failed: ${err.message}`);
    }
};

const createRoutesAction = async () => {
    if (!state.selectedFolder) {
        setStatus("Select a folder first to create routes.js.");
        return;
    }
    try {
        const response = await fetch("/api/routes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ path: state.selectedFolder })
        });
        const data = await response.json();
        if (!response.ok || !data.ok) {
            throw new Error(data.error || `HTTP ${response.status}`);
        }
        applyTree(data.tree);
        const hookMsg = data.hook?.hooked
            ? ` · hooked into ${data.hook.parent} (${data.hook.routePath})`
            : data.hook?.reason
                ? ` · ${data.hook.reason}`
                : "";
        setStatus(`${data.created ? "Created" : "Already exists"}: ${data.path}${hookMsg}`);
    } catch (err) {
        setStatus(`Create routes.js failed: ${err.message}`);
    }
};

const selectFolderAction = (_event, matchedEl) => {
    setSelectedFolder(matchedEl.dataset.path || "");
    const allNodes = document.querySelectorAll(".tree-node[data-type='directory']");
    allNodes.forEach((node) => {
        node.classList.toggle("selected", (node.dataset.path || "") === state.selectedFolder);
    });
    syncContextButtons(state.treeJson);
    setStatus(`Selected target folder: ${state.selectedFolder || "."}`);
};

const createEntry = async (endpoint, label) => {
    const base = state.selectedFolder || ".";
    const name = window.prompt(`New ${label} name (inside ${base}):`);
    if (!name || !name.trim()) {
        return;
    }

    const relPath = state.selectedFolder
        ? `${state.selectedFolder}/${name.trim()}`
        : name.trim();

    try {
        const response = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ path: relPath })
        });
        const data = await response.json();
        if (!response.ok || !data.ok) {
            throw new Error(data.error || `HTTP ${response.status}`);
        }
        if (label === "folder") {
            setSelectedFolder(data.path);
        }
        applyTree(data.tree);
        setStatus(`${data.created ? "Created" : "Already exists"}: ${data.path}`);
    } catch (err) {
        setStatus(`Create ${label} failed: ${err.message}`);
    }
};

const createFolderAction = () => createEntry("/api/folder", "folder");
const createFileAction = () => createEntry("/api/file", "file");

const refreshTreeAction = async () => {
    try {
        setStatus("Scanning workspace via GET /api/tree...");
        const response = await fetch("/api/tree");
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        const treeJson = await response.json();
        applyTree(treeJson);
        setStatus(`GET /api/tree · updated ${new Date().toLocaleTimeString()}`);
    } catch (err) {
        setStatus(`Failed to refresh tree.json: ${err.message}`);
    }
};

const copyTreeAction = async () => {
    try {
        const text = state.editors.tree.getValue();
        await navigator.clipboard.writeText(text);
        setStatus("Copied tree.json to clipboard.");
    } catch (err) {
        setStatus(`Copy failed: ${err.message}`);
    }
};

const downloadTreeAction = () => {
    const text = state.editors.tree.getValue();
    const blob = new Blob([text], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tree.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatus("Downloaded tree.json.");
};

const createEndpointsAction = async () => {
    if (!state.selectedFolder) {
        setStatus("Select a folder first to create endpoints.js.");
        return;
    }
    try {
        const response = await fetch("/api/endpoints", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ path: state.selectedFolder })
        });
        const data = await response.json();
        if (!response.ok || !data.ok) {
            throw new Error(data.error || `HTTP ${response.status}`);
        }
        applyTree(data.tree);
        setStatus(`${data.created ? "Created" : "Already exists"}: ${data.path}`);
    } catch (err) {
        setStatus(`Create endpoints.js failed: ${err.message}`);
    }
};

export default {
    setContext,
    selectFolderAction,
    createAppAction,
    createRoutesAction,
    createEndpointsAction,
    createFolderAction,
    createFileAction,
    refreshTreeAction,
    copyTreeAction,
    downloadTreeAction
};
