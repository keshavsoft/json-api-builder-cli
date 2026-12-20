import { state, setEditorMode } from "../state.js";

export function showJson(treeJson) {
    state.selectedFile = "";
    state.editor.setLanguage("json");
    state.editor.setValue(JSON.stringify(treeJson ?? {}, null, 2));
    setEditorMode("Objects = folders · Strings = files");
}
