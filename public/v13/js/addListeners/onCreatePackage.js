import { postPackage } from "../api/postPackage.js";
import { applyTree } from "../tree/applyTree.js";
import { openFileInEditor } from "../editors/openFileInEditor.js";
import { setStatus } from "../state.js";

export function onCreatePackage() {
    document.getElementById("createPackageButtonId")?.addEventListener("click", async () => {
        try {
            const data = await postPackage();
            applyTree(data.tree);
            const label = data.created ? "Created" : "Already exists";
            await openFileInEditor(data.path, `${label} (${data.source})`);
        } catch (err) {
            setStatus(`Create package.json failed: ${err.message}`);
        }
    });
}
