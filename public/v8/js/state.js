export const state = {
    editor: null,
    selectedFolder: "",
    selectedFile: "",
    treeJson: {}
};

export function setStatus(message) {
    const el = document.getElementById("statusTextId");
    if (el) el.textContent = message;
}

export function setEditorMode(label) {
    const el = document.getElementById("editorModeId");
    if (el) el.textContent = label;
}
