import { onRefresh } from "./onRefresh.js";
import { onCopyJson } from "./onCopyJson.js";
import { onDownloadTree } from "./onDownloadTree.js";
import { onCreateApp } from "./onCreateApp.js";
import { onCreatePackage } from "./onCreatePackage.js";
import { onSaveFile } from "./onSaveFile.js";
import { onCreateFolder } from "./onCreateFolder.js";
import { onCreateFile } from "./onCreateFile.js";
import { onCreateRoutes } from "./onCreateRoutes.js";
import { onCreateEndpoints } from "./onCreateEndpoints.js";
import { onSelectTreeItem } from "./onSelectTreeItem.js";
import { onDeleteFile } from "./onDeleteFile.js";
import { onAddPackageDep } from "./onAddPackageDep.js";
import { onInsertEndpointSnippet } from "./onInsertEndpointSnippet.js";

export function bindListeners() {
    onRefresh();
    onCopyJson();
    onDownloadTree();
    onCreateApp();
    onCreatePackage();
    onSaveFile();
    onCreateFolder();
    onCreateFile();
    onCreateRoutes();
    onCreateEndpoints();
    onSelectTreeItem();
    onDeleteFile();
    onAddPackageDep();
    onInsertEndpointSnippet();
}
