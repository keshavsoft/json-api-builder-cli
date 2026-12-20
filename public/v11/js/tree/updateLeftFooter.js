import { countTreeEntries } from "./countTreeEntries.js";

export function updateLeftFooter(treeJson) {
    const el = document.getElementById("leftFooterId");
    if (!el) return;
    const { folders, files } = countTreeEntries(treeJson);
    const folderLabel = folders === 1 ? "folder" : "folders";
    const fileLabel = files === 1 ? "file" : "files";
    el.textContent = `${folders} ${folderLabel} · ${files} ${fileLabel}`;
}
