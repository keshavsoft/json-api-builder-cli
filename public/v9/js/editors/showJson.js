import { state, setEditorMode } from "../state.js";
import { updateRightFooter } from "./updateRightFooter.js";

export function showJson(treeJson) {
    state.selectedFile = "";
    const text = JSON.stringify(treeJson ?? {}, null, 2);
    state.editor.setLanguage("json");
    state.editor.setValue(text);
    setEditorMode("Objects = folders · Strings = files");
    const delBtn = document.getElementById("deleteFileButtonId");
    if (delBtn) delBtn.hidden = true;
    updateRightFooter({ fileName: "tree.json", content: text, language: "json" });
}
