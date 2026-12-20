import { postFile } from "../api/postFile.js";
import { applyTree } from "../tree/applyTree.js";
import { state, setStatus } from "../state.js";

export function onCreateFile() {
    document.getElementById("createFileButtonId")?.addEventListener("click", async () => {
        const base = state.selectedFolder || ".";
        const name = window.prompt(`New file name (inside ${base}):`);
        if (!name || !name.trim()) return;

        const relPath = state.selectedFolder ? `${state.selectedFolder}/${name.trim()}` : name.trim();
        try {
            const data = await postFile(relPath);
            applyTree(data.tree);
            setStatus(`${data.created ? "Created" : "Already exists"}: ${data.path}`);
        } catch (err) {
            setStatus(`Create file failed: ${err.message}`);
        }
    });
}
