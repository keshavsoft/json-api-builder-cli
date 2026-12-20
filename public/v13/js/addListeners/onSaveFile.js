import { putFile } from "../api/putFile.js";
import { updateRightFooter } from "../editors/updateRightFooter.js";
import { state, setStatus } from "../state.js";
import { notifyRunner } from "../channel/notifyRunner.js";

async function saveCurrentFile() {
    const target = state.selectedFile;
    if (!target) return;

    const content = state.editor.getValue();
    try {
        await putFile(target, content);
        const language = state.editor.model?.getLanguageId?.() || "plaintext";
        updateRightFooter({ fileName: target, content, language });
        setStatus(`Saved: ${target}`);
        notifyRunner("FILE_SAVED", { path: target });
    } catch (err) {
        setStatus(`Save failed: ${err.message}`);
    }
}

export function onSaveFile() {
    document.getElementById("saveFileButtonId")?.addEventListener("click", saveCurrentFile);

    window.addEventListener("keydown", (event) => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
            if (!state.selectedFile) return;
            event.preventDefault();
            saveCurrentFile();
        }
    });
}
