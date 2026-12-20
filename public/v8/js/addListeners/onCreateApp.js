import { postApp } from "../api/postApp.js";
import { applyTree } from "../tree/applyTree.js";
import { setStatus } from "../state.js";

export function onCreateApp() {
    document.getElementById("createAppButtonId")?.addEventListener("click", async () => {
        try {
            const data = await postApp();
            applyTree(data.tree);
            setStatus(`${data.created ? "Created" : "Already exists"}: app.js (${data.source || "simple"})`);
        } catch (err) {
            setStatus(`Create app.js failed: ${err.message}`);
        }
    });
}
