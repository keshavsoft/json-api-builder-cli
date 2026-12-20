import { openFileInEditor } from "../editors/openFileInEditor.js";
import { showJson } from "../editors/showJson.js";
import { renderTree } from "../tree/renderTree.js";
import { updateTargetBar } from "../tree/updateTargetBar.js";
import { state, setStatus } from "../state.js";

export function onSelectTreeItem() {
    document.getElementById("explorerTreeId")?.addEventListener("click", async (event) => {
        const btn = event.target.closest(".tree-node");
        if (!btn) return;

        const relPath = btn.dataset.path || "";
        const type = btn.dataset.type;

        if (type === "file") {
            try {
                await openFileInEditor(relPath);
            } catch (err) {
                setStatus(`Open file failed: ${err.message}`);
            }
            return;
        }

        state.selectedFolder = relPath;
        showJson(state.treeJson);
        renderTree(state.treeJson);
        updateTargetBar();
        setStatus(`Selected target folder: ${state.selectedFolder || "."}`);
    });
}
