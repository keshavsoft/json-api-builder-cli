import { postEndpoints } from "../api/postEndpoints.js";
import { applyTree } from "../tree/applyTree.js";
import { state, setStatus } from "../state.js";

export function onCreateEndpoints() {
    document.getElementById("createEndpointsButtonId")?.addEventListener("click", async () => {
        if (!state.selectedFolder) {
            setStatus("Select a folder first to create endpoints.js.");
            return;
        }
        try {
            const data = await postEndpoints(state.selectedFolder);
            applyTree(data.tree);
            const hookMsg = data.hook?.hooked
                ? ` · hooked into ${data.hook.parent} (${data.hook.routePath})`
                : data.hook?.reason ? ` · ${data.hook.reason}` : "";
            setStatus(`${data.created ? "Created" : "Already exists"}: ${data.path}${hookMsg}`);
        } catch (err) {
            setStatus(`Create endpoints.js failed: ${err.message}`);
        }
    });
}
