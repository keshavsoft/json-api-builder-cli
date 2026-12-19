import MonacoEditor from "../../shared/MonacoEditor.js";
import printWithLayout from "../../shared/printWithLayout.js";

const bundleUrl = "../../json/v1/index.json";

const flattenEntries = (templates = {}, layouts = {}) => {
    const items = [];
    for (const [group, variants] of Object.entries(templates)) {
        for (const [variant, ast] of Object.entries(variants)) {
            items.push({
                key: `${group}.${variant}`,
                ast,
                layout: layouts[group]?.[variant] ?? {}
            });
        }
    }
    return items;
};

const setStatus = (text, tone = "light") => {
    const badge = document.getElementById("statusBadgeId");
    badge.textContent = text;
    badge.className = `badge rounded-pill border match-count-badge text-bg-${tone}`;
};

const start = async () => {
    const response = await fetch(bundleUrl);
    if (!response.ok) {
        throw new Error(`Failed to load ${bundleUrl}: ${response.status}`);
    }
    const bundle = await response.json();
    const entries = flattenEntries(bundle.templates, bundle.layouts);

    const selectEl = document.getElementById("templateSelectId");
    const astTabBtn = document.getElementById("astTabButtonId");
    const layoutTabBtn = document.getElementById("layoutTabButtonId");
    const buildJsBtn = document.getElementById("buildJsButtonId");
    const copyJsBtn = document.getElementById("copyJsButtonId");
    const selectedKeyEl = document.getElementById("selectedKeyId");
    const sourceStatusEl = document.getElementById("sourceStatusId");

    sourceStatusEl.textContent = `${bundleUrl} (${bundle.version})`;

    entries.forEach(({ key }) => {
        const option = document.createElement("option");
        option.value = key;
        option.textContent = key;
        selectEl.append(option);
    });

    const requestedKey = new URLSearchParams(window.location.search).get("key");
    const initialEntry = entries.find((item) => item.key === requestedKey) ?? entries[0];
    selectEl.value = initialEntry.key;

    let activeKey = initialEntry.key;
    let activeTab = "ast";
    const workingState = new Map(
        entries.map(({ key, ast, layout }) => [
            key,
            {
                astText: JSON.stringify(ast, null, 2),
                layoutText: JSON.stringify(layout, null, 2)
            }
        ])
    );

    const leftEditor = await new MonacoEditor({
        elementId: "leftEditorId",
        language: "json",
        value: workingState.get(activeKey).astText
    }).initialize();

    const rightEditor = await new MonacoEditor({
        elementId: "rightEditorId",
        language: "javascript",
        value: ""
    }).initialize();

    const saveCurrentBuffer = () => {
        const state = workingState.get(activeKey);
        if (!state) return;
        if (activeTab === "ast") {
            state.astText = leftEditor.getValue();
        } else {
            state.layoutText = leftEditor.getValue();
        }
    };

    const renderTabButtons = () => {
        astTabBtn.className = activeTab === "ast" ? "btn btn-primary" : "btn btn-outline-primary";
        layoutTabBtn.className = activeTab === "layout" ? "btn btn-primary" : "btn btn-outline-primary";
    };

    const buildJs = () => {
        saveCurrentBuffer();
        const state = workingState.get(activeKey);

        try {
            const ast = JSON.parse(state.astText);
            const layout = JSON.parse(state.layoutText);
            const jsCode = printWithLayout(ast, layout);
            rightEditor.setLanguage("javascript");
            rightEditor.setValue(jsCode);
            selectedKeyEl.textContent = `${activeKey} → js`;
            const lineCount = jsCode === "" ? 0 : jsCode.split(/\r?\n/).length;
            setStatus(`${lineCount} lines`, "success");
        } catch (err) {
            setStatus("invalid json", "danger");
            rightEditor.setValue(`// Error building JS:\n// ${err.message}`);
        }
    };

    const switchTab = (nextTab) => {
        if (nextTab === activeTab) return;
        saveCurrentBuffer();
        activeTab = nextTab;
        const state = workingState.get(activeKey);
        leftEditor.setValue(activeTab === "ast" ? state.astText : state.layoutText);
        renderTabButtons();
    };

    const switchTemplate = (nextKey) => {
        saveCurrentBuffer();
        activeKey = nextKey;
        const state = workingState.get(activeKey);
        leftEditor.setValue(activeTab === "ast" ? state.astText : state.layoutText);
        const url = new URL(window.location.href);
        url.searchParams.set("key", activeKey);
        window.history.replaceState({}, "", url);
        buildJs();
    };

    selectEl.addEventListener("change", () => switchTemplate(selectEl.value));
    astTabBtn.addEventListener("click", () => switchTab("ast"));
    layoutTabBtn.addEventListener("click", () => switchTab("layout"));
    buildJsBtn.addEventListener("click", buildJs);
    copyJsBtn.addEventListener("click", async () => {
        await navigator.clipboard.writeText(rightEditor.getValue());
        const prev = copyJsBtn.textContent;
        copyJsBtn.textContent = "Copied!";
        window.setTimeout(() => { copyJsBtn.textContent = prev; }, 1200);
    });

    buildJs();
};

start().catch((err) => {
    console.error(err);
    setStatus("load error", "danger");
});
