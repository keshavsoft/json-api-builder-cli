import { postApp } from "../api/postApp.js";
import { applyTree } from "../tree/applyTree.js";
import { openFileInEditor } from "../editors/openFileInEditor.js";
import { setStatus } from "../state.js";

export function onCreateApp() {
    document.getElementById("createAppButtonId")?.addEventListener("click", async () => {
        try {
            const data = await postApp();
            applyTree(data.tree);
            const label = data.created ? "Created" : "Already exists";
            await openFileInEditor(data.path, `${label} (${data.source || "simple"})`);
        } catch (err) {
            setStatus(`Create app.js failed: ${err.message}`);
        }
    });
}
