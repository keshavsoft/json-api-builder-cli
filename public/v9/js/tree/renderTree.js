import { state } from "../state.js";
import { getIcon } from "./getIcon.js";

function makeRow({ label, relPath, type, depth }) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tree-node";
    btn.dataset.path = relPath;
    btn.dataset.type = type;
    btn.style.paddingLeft = `${12 + depth * 16}px`;

    if (type === "file") {
        btn.classList.add("is-file");
        if (relPath === state.selectedFile) btn.classList.add("selected");
    } else if (!state.selectedFile && relPath === state.selectedFolder) {
        btn.classList.add("selected");
    }

    const icon = document.createElement("span");
    icon.className = "tree-icon";
    icon.textContent = getIcon(label, type);

    const text = document.createElement("span");
    text.textContent = label;

    btn.append(icon, text);
    return btn;
}

export function renderTree(treeJson) {
    const container = document.getElementById("explorerTreeId");
    if (!container) return;

    const rows = [makeRow({ label: ". (root)", relPath: "", type: "directory", depth: 0 })];

    const walk = (node, prefix, depth) => {
        for (const [name, value] of Object.entries(node)) {
            const relPath = prefix ? `${prefix}/${name}` : name;
            const isDir = value !== null && typeof value === "object" && !Array.isArray(value);
            rows.push(makeRow({ label: name, relPath, type: isDir ? "directory" : "file", depth }));
            if (isDir) walk(value, relPath, depth + 1);
        }
    };

    walk(treeJson ?? {}, "", 1);
    container.replaceChildren(...rows);
}
