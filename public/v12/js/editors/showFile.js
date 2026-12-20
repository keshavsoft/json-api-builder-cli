import { state, setEditorMode } from "../state.js";
import { updateRightFooter } from "./updateRightFooter.js";
import { syncContextBands } from "./syncContextBands.js";

function guessLanguage(relPath) {
    if (relPath.endsWith(".json")) return "json";
    if (relPath.endsWith(".js") || relPath.endsWith(".mjs")) return "javascript";
    if (relPath.endsWith(".css")) return "css";
    if (relPath.endsWith(".html")) return "html";
    if (relPath.endsWith(".md")) return "markdown";
    return "plaintext";
}

export function showFile(relPath, content) {
    const language = guessLanguage(relPath);
    state.selectedFile = relPath;
    state.editor.setLanguage(language);
    state.editor.setValue(content);
    setEditorMode(`Viewing: ${relPath}`);
    const saveBtn = document.getElementById("saveFileButtonId");
    if (saveBtn) saveBtn.hidden = false;
    const delBtn = document.getElementById("deleteFileButtonId");
    if (delBtn) delBtn.hidden = false;
    updateRightFooter({ fileName: relPath, content, language });
    syncContextBands(relPath);
}
