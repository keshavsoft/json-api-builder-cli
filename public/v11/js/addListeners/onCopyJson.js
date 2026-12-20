import { state, setStatus } from "../state.js";

export function onCopyJson() {
    document.getElementById("copyTreeButtonId")?.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(state.editor.getValue());
            setStatus("Copied editor content to clipboard.");
        } catch (err) {
            setStatus(`Copy failed: ${err.message}`);
        }
    });
}
