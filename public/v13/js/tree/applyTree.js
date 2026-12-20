import { state } from "../state.js";
import { renderTree } from "../tree/renderTree.js";
import { updateTargetBar } from "../tree/updateTargetBar.js";
import { updateLeftFooter } from "../tree/updateLeftFooter.js";
import { showJson } from "../editors/showJson.js";

export function applyTree(treeJson) {
    state.treeJson = treeJson ?? {};
    showJson(state.treeJson);
    renderTree(state.treeJson);
    updateTargetBar();
    updateLeftFooter(state.treeJson);
}
