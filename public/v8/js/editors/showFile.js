import { state, setEditorMode } from "../state.js";

function guessLanguage(relPath) {
    if (relPath.endsWith(".json")) return "json";
    if (relPath.endsWith(".js") || relPath.endsWith(".mjs")) return "javascript";
    if (relPath.endsWith(".css")) return "css";
    if (relPath.endsWith(".html")) return "html";
    if (relPath.endsWith(".md")) return "markdown";
    return "plaintext";
}

export function showFile(relPath, content) {
    state.selectedFile = relPath;
    state.editor.setLanguage(guessLanguage(relPath));
    state.editor.setValue(content);
    setEditorMode(`Viewing: ${relPath}`);
}
