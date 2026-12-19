const state = {
    editors: null
};

const setStatus = (message) => {
    const el = document.getElementById("statusTextId");
    if (el) {
        el.textContent = message;
    }
};

const setContext = ({ editors }) => {
    state.editors = editors;
};

const refreshTreeAction = async () => {
    try {
        setStatus("Scanning workspace via GET /api/tree...");
        const response = await fetch("/api/tree");
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        const treeJson = await response.json();
        state.editors.tree.setValue(JSON.stringify(treeJson, null, 2));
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
    refreshTreeAction,
    copyTreeAction,
    downloadTreeAction
};
