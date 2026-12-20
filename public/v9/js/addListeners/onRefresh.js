import { fetchTree } from "../api/fetchTree.js";
import { applyTree } from "../tree/applyTree.js";
import { setStatus } from "../state.js";

export function onRefresh() {
    document.getElementById("refreshTreeButtonId")?.addEventListener("click", async () => {
        try {
            setStatus("Scanning workspace via GET /api/tree...");
            applyTree(await fetchTree());
            setStatus(`GET /api/tree · updated ${new Date().toLocaleTimeString()}`);
        } catch (err) {
            setStatus(`Failed to refresh tree.json: ${err.message}`);
        }
    });
}
