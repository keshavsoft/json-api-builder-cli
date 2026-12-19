import printWithLayout from "../printWithLayout.js";

let context = {};

const setStatus = (text, tone = "light") => {
    const badge = document.getElementById("statusBadgeId");
    badge.textContent = text;
    badge.className = `badge rounded-pill border match-count-badge text-bg-${tone}`;
};

const saveCurrentBuffer = () => {
    const { editors, state } = context;
    state.working.set(state.activeFlavor, editors.left.getValue());
};

const renderButtons = () => {
    const { state } = context;
    document.querySelectorAll(".flavor-btn").forEach((btn) => {
        const isActive = btn.dataset.flavor === state.activeFlavor;
        btn.className = isActive
            ? "btn btn-sm btn-primary flavor-btn"
            : "btn btn-sm btn-outline-primary flavor-btn";
    });
};

const copyWithFeedback = async (text, targetEl) => {
    await navigator.clipboard.writeText(text);
    const originalText = targetEl.textContent;
    targetEl.textContent = "Copied!";
    window.setTimeout(() => { targetEl.textContent = originalText; }, 1200);
};

export const actions = {
    setContext: (nextContext) => {
        context = nextContext;
    },

    selectFlavorAction: (_event, matchElement) => {
        const nextFlavor = matchElement.dataset.flavor;
        const { editors, state } = context;
        if (!nextFlavor || nextFlavor === state.activeFlavor) return;

        saveCurrentBuffer();
        state.activeFlavor = nextFlavor;
        editors.left.setValue(state.working.get(state.activeFlavor));

        const url = new URL(window.location.href);
        url.searchParams.set("flavor", state.activeFlavor);
        window.history.replaceState({}, "", url);

        renderButtons();
        actions.buildJsAction();
    },

    buildJsAction: () => {
        const { editors, state } = context;
        saveCurrentBuffer();

        try {
            const ast = JSON.parse(state.working.get(state.activeFlavor));
            const jsCode = printWithLayout(ast);
            editors.right.setLanguage("javascript");
            editors.right.setValue(jsCode);
            document.getElementById("selectedKeyId").textContent = `${state.groupLabel} · ${state.activeFlavor} → js`;
            const lineCount = jsCode === "" ? 0 : jsCode.split(/\r?\n/).length;
            setStatus(`${lineCount} lines`, "success");
        } catch (err) {
            setStatus("invalid json", "danger");
            editors.right.setValue(`// Error building JS:\n// ${err.message}`);
        }
    },

    copyJsAction: (_event, matchElement) => {
        copyWithFeedback(context.editors.right.getValue(), matchElement);
    }
};

export default actions;
