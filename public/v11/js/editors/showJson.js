import { state, setEditorMode } from "../state.js";
import { updateRightFooter } from "./updateRightFooter.js";
import { syncContextBands } from "./syncContextBands.js";

export function showJson(treeJson) {
    state.selectedFile = "";
    const text = JSON.stringify(treeJson ?? {}, null, 2);
    state.editor.setLanguage("json");
    state.editor.setValue(text);
    setEditorMode("Objects = folders · Strings = files");
    const saveBtn = document.getElementById("saveFileButtonId");
    if (saveBtn) saveBtn.hidden = true;
    const delBtn = document.getElementById("deleteFileButtonId");
    if (delBtn) delBtn.hidden = true;
    updateRightFooter({ fileName: "tree.json", content: text, language: "json" });
    syncContextBands("");
}
