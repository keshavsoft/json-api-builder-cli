const rootPathEl = document.getElementById("rootPath");
const statusBarEl = document.getElementById("statusBar");
const editorContainer = document.getElementById("editor");
const fallbackEl = document.getElementById("fallbackEditor");
const refreshBtn = document.getElementById("refreshBtn");

let monacoEditor = null;

function initMonaco(initialText) {
    return new Promise((resolve) => {
        if (typeof window.require !== "function") {
            editorContainer.hidden = true;
            fallbackEl.hidden = false;
            fallbackEl.textContent = initialText;
            resolve(null);
            return;
        }

        window.require.config({
            paths: { vs: "https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs" }
        });

        window.require(["vs/editor/editor.main"], () => {
            const editor = window.monaco.editor.create(editorContainer, {
                value: initialText,
                language: "json",
                readOnly: true,
                theme: "vs",
                automaticLayout: true,
                minimap: { enabled: false },
                fontSize: 13,
                scrollBeyondLastLine: false
            });
            resolve(editor);
        }, () => {
            editorContainer.hidden = true;
            fallbackEl.hidden = false;
            fallbackEl.textContent = initialText;
            resolve(null);
        });
    });
}

function setEditorValue(text) {
    if (monacoEditor) {
        monacoEditor.setValue(text);
    } else {
        fallbackEl.textContent = text;
    }
}

async function fetchTree() {
    statusBarEl.textContent = "Scanning workspace...";
    const res = await fetch("/api/tree");
    if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
    }
    const payload = await res.json();
    rootPathEl.textContent = payload.rootDir;
    const formatted = JSON.stringify(payload.tree, null, 2);
    const updatedAt = new Date().toLocaleTimeString();
    statusBarEl.textContent = `GET /api/tree · updated ${updatedAt}`;
    return formatted;
}

async function refresh() {
    try {
        const formatted = await fetchTree();
        setEditorValue(formatted);
    } catch (err) {
        statusBarEl.textContent = `Error loading tree: ${err.message}`;
    }
}

async function boot() {
    try {
        const formatted = await fetchTree();
        monacoEditor = await initMonaco(formatted);
    } catch (err) {
        statusBarEl.textContent = `Error loading tree: ${err.message}`;
    }
}

refreshBtn.addEventListener("click", refresh);
boot();
