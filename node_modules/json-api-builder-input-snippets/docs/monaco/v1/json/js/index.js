import editors from "./editors/index.js";
import addListeners from "./addListeners/index.js";
import actions from "./addListeners/actions.js";

const bundleUrl = "../../../json/v1/index.json";

const start = async () => {
    const response = await fetch(bundleUrl);
    if (!response.ok) {
        throw new Error(`Failed to load ${bundleUrl}: ${response.status}`);
    }
    const indexJson = await response.json();

    const editorApi = await editors({ indexJson });
    addListeners({ editors: editorApi });

    const jsonPath = new URLSearchParams(window.location.search).get("jsonPath");
    if (jsonPath) document.getElementById("jsonPathInputId").value = jsonPath;
    actions.queryJsonPathAction();
};

start().catch(console.error);
