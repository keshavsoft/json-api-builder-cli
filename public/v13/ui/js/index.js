import MonacoEditor from "../../monaco/MonacoEditor.js";

const channel = new BroadcastChannel("json-api-builder-cli");

const fileListEl = document.getElementById("uiFileListId");
const leftFooterEl = document.getElementById("uiLeftFooterId");
const statusTextEl = document.getElementById("uiStatusTextId");
const rightFileEl = document.getElementById("uiRightFooterFileId");
const rightMetaEl = document.getElementById("uiRightFooterMetaId");
const bottomStatusEl = document.getElementById("uiBottomStatusId");
const saveBtn = document.getElementById("uiSaveFileBtnId");
const deleteBtn = document.getElementById("uiDeleteFileBtnId");

const STARTERS = {
    "public/index.html": `<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>My API UI</title>
    <link rel="stylesheet" href="./styles.css">
</head>
<body>
    <h1>Live API Viewer</h1>
    <button id="loadBtn">Load /receipts/show</button>
    <pre id="output">Click the button to fetch data...</pre>
    <script type="module" src="./app.js"></script>
</body>
</html>
`,
    "public/styles.css": `body {
    font-family: system-ui, sans-serif;
    max-width: 900px;
    margin: 2rem auto;
    padding: 0 1rem;
    color: #0f172a;
}

pre {
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 1rem;
    overflow: auto;
}
`,
    "public/app.js": `document.getElementById("loadBtn")?.addEventListener("click", async () => {
    const out = document.getElementById("output");
    out.textContent = "Loading...";
    const res = await fetch("/receipts/show");
    const data = await res.json();
    out.textContent = JSON.stringify(data, null, 2);
});
`
};

let editor = null;
let currentPath = "";

function languageFor(filePath) {
    if (filePath.endsWith(".html")) return "html";
    if (filePath.endsWith(".css")) return "css";
    if (filePath.endsWith(".js")) return "javascript";
    if (filePath.endsWith(".json")) return "json";
    return "plaintext";
}

function collectPublicFiles(node, prefix = "") {
    if (!node || typeof node !== "object") return [];
    const results = [];
    for (const [key, val] of Object.entries(node)) {
        const full = prefix ? `${prefix}/${key}` : key;
        if (typeof val === "string") {
            results.push(full);
        } else if (val && typeof val === "object") {
            results.push(...collectPublicFiles(val, full));
        }
    }
    return results;
}

async function refreshPublicTree() {
    const res = await fetch("/api/tree");
    const data = await res.json();
    const publicNode = data?.tree?.public;
    const files = publicNode ? collectPublicFiles(publicNode, "public") : [];

    fileListEl.innerHTML = "";
    if (!publicNode) {
        const empty = document.createElement("div");
        empty.style.padding = "12px";
        empty.style.color = "#64748b";
        empty.style.fontSize = "12px";
        empty.textContent = "No public/ folder yet. Click '+ public/' above to create it.";
        fileListEl.appendChild(empty);
        leftFooterEl.textContent = "public/ not created";
        return;
    }

    for (const filePath of files) {
        const row = document.createElement("button");
        row.type = "button";
        row.className = "tree-row";
        row.style.width = "100%";
        row.style.textAlign = "left";
        row.style.border = "0";
        row.style.background = filePath === currentPath ? "#ede9fe" : "transparent";
        row.style.padding = "6px 12px";
        row.style.cursor = "pointer";
        row.textContent = `📄 ${filePath.replace(/^public\//, "")}`;
        row.addEventListener("click", () => openFile(filePath));
        fileListEl.appendChild(row);
    }

    leftFooterEl.textContent = `${files.length} file${files.length === 1 ? "" : "s"} in public/`;
}

async function openFile(filePath) {
    const res = await fetch(`/api/file?path=${encodeURIComponent(filePath)}`);
    const data = await res.json();
    if (!res.ok) {
        statusTextEl.textContent = data.error ?? "Failed to open file";
        return;
    }
    currentPath = filePath;
    const lang = languageFor(filePath);
    editor.setLanguage(lang);
    editor.setValue(data.content ?? "");
    statusTextEl.textContent = `Editing ${filePath}`;
    rightFileEl.textContent = filePath;
    rightMetaEl.textContent = lang;
    saveBtn.hidden = false;
    deleteBtn.hidden = false;
    refreshPublicTree();
}

async function ensurePublicAndCreate(filePath, content) {
    await fetch("/api/folder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: "public" })
    });
    if (filePath) {
        await fetch("/api/file", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ path: filePath })
        });
        await fetch("/api/file", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ path: filePath, content })
        });
        channel.postMessage({
            type: "FILE_SAVED",
            time: new Date().toLocaleTimeString(),
            path: filePath,
            snippet: "UI starter"
        });
        bottomStatusEl.textContent = `Created ${filePath}`;
        await openFile(filePath);
    } else {
        bottomStatusEl.textContent = "Created public/";
        await refreshPublicTree();
    }
}

async function saveCurrentFile() {
    if (!currentPath || !editor) return;
    const content = editor.getValue();
    const res = await fetch("/api/file", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: currentPath, content })
    });
    if (res.ok) {
        statusTextEl.textContent = `Saved ${currentPath}`;
        bottomStatusEl.textContent = `Saved ${currentPath} at ${new Date().toLocaleTimeString()}`;
        channel.postMessage({
            type: "FILE_SAVED",
            time: new Date().toLocaleTimeString(),
            path: currentPath,
            snippet: "UI edit"
        });
    }
}

async function deleteCurrentFile() {
    if (!currentPath) return;
    if (!confirm(`Delete ${currentPath}?`)) return;
    const res = await fetch(`/api/file?path=${encodeURIComponent(currentPath)}`, {
        method: "DELETE"
    });
    if (res.ok) {
        bottomStatusEl.textContent = `Deleted ${currentPath}`;
        currentPath = "";
        editor.setLanguage("plaintext");
        editor.setValue("");
        rightFileEl.textContent = "No file selected";
        saveBtn.hidden = true;
        deleteBtn.hidden = true;
        await refreshPublicTree();
    }
}

async function init() {
    editor = new MonacoEditor({
        elementId: "uiEditorId",
        value: "// Select a file in public/ or click a starter button on the left.\n",
        language: "javascript",
        readOnly: false
    });
    await editor.initialize();

    document.getElementById("refreshUiBtnId").addEventListener("click", refreshPublicTree);
    document.getElementById("createPublicFolderBtnId").addEventListener("click", () => ensurePublicAndCreate(null, ""));
    document.getElementById("createIndexHtmlBtnId").addEventListener("click", () => ensurePublicAndCreate("public/index.html", STARTERS["public/index.html"]));
    document.getElementById("createStylesCssBtnId").addEventListener("click", () => ensurePublicAndCreate("public/styles.css", STARTERS["public/styles.css"]));
    document.getElementById("createAppJsBtnId").addEventListener("click", () => ensurePublicAndCreate("public/app.js", STARTERS["public/app.js"]));
    saveBtn.addEventListener("click", saveCurrentFile);
    deleteBtn.addEventListener("click", deleteCurrentFile);

    await refreshPublicTree();
}

init();
