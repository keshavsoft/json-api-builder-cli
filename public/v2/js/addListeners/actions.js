const state = {
    editors: null,
    selectedFolder: ""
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

        const icon = document.createElement("span");
        icon.className = "tree-icon";
        icon.textContent = type === "directory" ? "▾" : "•";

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

const syncAppButton = (treeJson) => {
    const btn = document.getElementById("createAppButtonId");
    if (!btn) return;
    const hasApp = Object.prototype.hasOwnProperty.call(treeJson ?? {}, "app.js");
    btn.disabled = hasApp;
    btn.textContent = hasApp ? "app.js ✓" : "+ app.js";
};

const applyTree = (treeJson) => {
    state.editors.tree.setValue(JSON.stringify(treeJson, null, 2));
    renderExplorerTree(treeJson);
    syncAppButton(treeJson);
};

const setContext = ({ editors, treeJson }) => {
    state.editors = editors;
    setSelectedFolder("");
    if (treeJson) {
        renderExplorerTree(treeJson);
        syncAppButton(treeJson);
    }
};

const createAppAction = async () => {
    try {
        const response = await fetch("/api/app", { method: "POST" });
        const data = await response.json();
        if (!response.ok || !data.ok) {
            throw new Error(data.error || `HTTP ${response.status}`);
        }
        applyTree(data.tree);
        setStatus(`${data.created ? "Created" : "Already exists"}: app.js (simple starter)`);
    } catch (err) {
        setStatus(`Create app.js failed: ${err.message}`);
    }
};

const selectFolderAction = (_event, matchedEl) => {
    setSelectedFolder(matchedEl.dataset.path || "");
    const allNodes = document.querySelectorAll(".tree-node[data-type='directory']");
    allNodes.forEach((node) => {
        node.classList.toggle("selected", (node.dataset.path || "") === state.selectedFolder);
    });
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

export default {
    setContext,
    selectFolderAction,
    createAppAction,
    createFolderAction,
    createFileAction,
    refreshTreeAction,
    copyTreeAction,
    downloadTreeAction
};
