import { deleteFile } from "../api/deleteFile.js";
import { applyTree } from "../tree/applyTree.js";
import { state, setStatus } from "../state.js";

export function onDeleteFile() {
    document.getElementById("deleteFileButtonId")?.addEventListener("click", async () => {
        const target = state.selectedFile;
        if (!target) return;

        const confirmed = window.confirm(`Delete file "${target}"?\n\nNote: parent imports in app.js/routes.js are not auto-removed.`);
        if (!confirmed) return;

        try {
            const data = await deleteFile(target);
            applyTree(data.tree);
            setStatus(`Deleted: ${data.path}`);
        } catch (err) {
            setStatus(`Delete failed: ${err.message}`);
        }
    });
}
