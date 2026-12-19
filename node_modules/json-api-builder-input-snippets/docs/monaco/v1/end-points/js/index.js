import editors from "./editors/index.js";
import addListeners from "./addListeners/index.js";
import actions from "./addListeners/actions.js";

const bundleUrl = "../../../json/v1/index.json";
const groupKey = "endPoints";
const groupLabel = "endpoints.js";

const start = async () => {
    const response = await fetch(bundleUrl);
    if (!response.ok) {
        throw new Error(`Failed to load ${bundleUrl}: ${response.status}`);
    }
    const bundle = await response.json();
    const variants = bundle.snippets?.[groupKey] ?? {};
    const flavorKeys = Object.keys(variants);

    document.getElementById("sourceStatusId").textContent = `${bundleUrl} (${bundle.version})`;

    const requestedFlavor = new URLSearchParams(window.location.search).get("flavor");
    const activeFlavor = flavorKeys.includes(requestedFlavor) ? requestedFlavor : flavorKeys[0];

    const working = new Map(
        flavorKeys.map((flavor) => [flavor, JSON.stringify(variants[flavor], null, 2)])
    );

    const flavorNavEl = document.getElementById("flavorNavId");
    flavorKeys.forEach((flavor) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.dataset.flavor = flavor;
        btn.textContent = flavor;
        btn.className = flavor === activeFlavor
            ? "btn btn-sm btn-primary flavor-btn"
            : "btn btn-sm btn-outline-primary flavor-btn";
        flavorNavEl.append(btn);
    });

    const state = { groupKey, groupLabel, flavorKeys, activeFlavor, working };

    const editorInstances = await editors(working.get(activeFlavor));
    addListeners({ editors: editorInstances, state });
    actions.buildJsAction();
};

start().catch(console.error);
