import editors from "./editors/index.js";
import addListeners from "./addListeners/index.js";

const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) {
        el.textContent = text;
    }
};

const start = async () => {
    const [infoRes, treeRes] = await Promise.all([
        fetch("/api/info"),
        fetch("/api/tree")
    ]);

    if (!infoRes.ok) {
        throw new Error(`Failed to load /api/info: ${infoRes.status}`);
    }
    if (!treeRes.ok) {
        throw new Error(`Failed to load /api/tree: ${treeRes.status}`);
    }

    const info = await infoRes.json();
    const treeJson = await treeRes.json();

    setText("rootPathId", info.rootDir);

    const editorApi = await editors({ treeJson });
    addListeners({ editors: editorApi, treeJson });

    setText("statusTextId", `GET /api/tree · ready (${new Date().toLocaleTimeString()})`);
};

start().catch((err) => {
    console.error(err);
    setText("statusTextId", `Startup error: ${err.message}`);
});
