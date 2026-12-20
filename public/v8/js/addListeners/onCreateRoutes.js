import { postRoutes } from "../api/postRoutes.js";
import { applyTree } from "../tree/applyTree.js";
import { state, setStatus } from "../state.js";

export function onCreateRoutes() {
    document.getElementById("createRoutesButtonId")?.addEventListener("click", async () => {
        if (!state.selectedFolder) {
            setStatus("Select a folder first to create routes.js.");
            return;
        }
        try {
            const data = await postRoutes(state.selectedFolder);
            applyTree(data.tree);
            const hookMsg = data.hook?.hooked
                ? ` · hooked into ${data.hook.parent} (${data.hook.routePath})`
                : data.hook?.reason ? ` · ${data.hook.reason}` : "";
            setStatus(`${data.created ? "Created" : "Already exists"}: ${data.path}${hookMsg}`);
        } catch (err) {
            setStatus(`Create routes.js failed: ${err.message}`);
        }
    });
}
