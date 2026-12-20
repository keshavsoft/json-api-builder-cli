import { ENDPOINT_SNIPPETS } from "../catalog/endpointSnippets.js";
import { putFile } from "../api/putFile.js";
import { updateRightFooter } from "../editors/updateRightFooter.js";
import { state, setStatus } from "../state.js";
import { notifyRunner } from "../channel/notifyRunner.js";

function populateSnippetSelect(selectEl) {
    const options = ENDPOINT_SNIPPETS.map((item) => {
        const opt = document.createElement("option");
        opt.value = item.id;
        opt.textContent = item.label;
        return opt;
    });
    selectEl.replaceChildren(...options);
}

export function onInsertEndpointSnippet() {
    const selectEl = document.getElementById("endpointSnippetSelectId");
    const btn = document.getElementById("insertEndpointSnippetButtonId");
    if (!selectEl || !btn) return;

    populateSnippetSelect(selectEl);

    btn.addEventListener("click", async () => {
        if (!state.selectedFile) return;
        const snippet = ENDPOINT_SNIPPETS.find((item) => item.id === selectEl.value);
        if (!snippet) return;

        try {
            const code = snippet.build();
            state.editor.setValue(code);
            await putFile(state.selectedFile, code);
            updateRightFooter({ fileName: state.selectedFile, content: code, language: "javascript" });
            setStatus(`Inserted ${snippet.label} into ${state.selectedFile}`);
            notifyRunner("FILE_SAVED", { path: state.selectedFile, snippet: snippet.label });
        } catch (err) {
            setStatus(`Insert snippet failed: ${err.message}`);
        }
    });
}
