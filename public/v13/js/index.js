import MonacoEditor from "../monaco/MonacoEditor.js";
import { fetchInfo } from "./api/fetchInfo.js";
import { fetchTree } from "./api/fetchTree.js";
import { applyTree } from "./tree/applyTree.js";
import { bindListeners } from "./addListeners/index.js";
import { state, setStatus } from "./state.js";

async function boot() {
    state.editor = new MonacoEditor({
        elementId: "treeEditorId",
        language: "json",
        value: "{}"
    });
    await state.editor.initialize();

    bindListeners();

    try {
        const [info, treeJson] = await Promise.all([fetchInfo(), fetchTree()]);
        const rootEl = document.getElementById("rootPathId");
        if (rootEl) rootEl.textContent = info.rootDir;
        applyTree(treeJson);
        setStatus(`GET /api/tree · ready (${new Date().toLocaleTimeString()})`);
    } catch (err) {
        setStatus(`Startup failed: ${err.message}`);
    }
}

boot();
