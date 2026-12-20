import { postFolder } from "../api/postFolder.js";
import { applyTree } from "../tree/applyTree.js";
import { state, setStatus } from "../state.js";

export function onCreateFolder() {
    document.getElementById("createFolderButtonId")?.addEventListener("click", async () => {
        const base = state.selectedFolder || ".";
        const name = window.prompt(`New folder name (inside ${base}):`);
        if (!name || !name.trim()) return;

        const relPath = state.selectedFolder ? `${state.selectedFolder}/${name.trim()}` : name.trim();
        try {
            const data = await postFolder(relPath);
            state.selectedFolder = data.path;
            applyTree(data.tree);
            setStatus(`${data.created ? "Created" : "Already exists"}: ${data.path}`);
        } catch (err) {
            setStatus(`Create folder failed: ${err.message}`);
        }
    });
}
