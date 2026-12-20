import { fetchFile } from "../api/fetchFile.js";
import { showFile } from "./showFile.js";
import { renderTree } from "../tree/renderTree.js";
import { state, setStatus } from "../state.js";

/**
 * Fetches a file from GET /api/file and displays it in the Monaco editor.
 */
export async function openFileInEditor(relPath, statusPrefix = "Opened file") {
    const data = await fetchFile(relPath);
    showFile(data.path, data.content);
    renderTree(state.treeJson);
    setStatus(`${statusPrefix}: ${data.path}`);
    return data;
}
