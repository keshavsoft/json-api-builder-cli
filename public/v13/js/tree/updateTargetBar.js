import { state } from "../state.js";
import { getNodeAtPath } from "./getNodeAtPath.js";

export function updateTargetBar() {
    const targetEl = document.getElementById("selectedPathId");
    if (targetEl) targetEl.textContent = state.selectedFolder || ".";

    const packageBtn = document.getElementById("createPackageButtonId");
    const appBtn = document.getElementById("createAppButtonId");
    const routesBtn = document.getElementById("createRoutesButtonId");
    const endpointsBtn = document.getElementById("createEndpointsButtonId");

    const tree = state.treeJson ?? {};
    const isRoot = !state.selectedFolder;

    if (packageBtn) {
        packageBtn.hidden = !isRoot || Object.prototype.hasOwnProperty.call(tree, "package.json");
    }

    if (appBtn) {
        appBtn.hidden = !isRoot || Object.prototype.hasOwnProperty.call(tree, "app.js");
    }

    if (isRoot) {
        if (routesBtn) routesBtn.hidden = true;
        if (endpointsBtn) endpointsBtn.hidden = true;
        return;
    }

    const folderNode = getNodeAtPath(tree, state.selectedFolder);
    const isObj = folderNode !== null && typeof folderNode === "object";
    const hasRoutes = isObj && Object.prototype.hasOwnProperty.call(folderNode, "routes.js");
    const hasEndpoints = isObj && (
        Object.prototype.hasOwnProperty.call(folderNode, "endpoints.js") ||
        Object.prototype.hasOwnProperty.call(folderNode, "end-points.js")
    );

    if (routesBtn) routesBtn.hidden = hasRoutes;
    if (endpointsBtn) endpointsBtn.hidden = hasEndpoints;
}
