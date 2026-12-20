import { TALLY_PACKAGES } from "../catalog/tallyPackages.js";
import { putFile } from "../api/putFile.js";
import { updateRightFooter } from "../editors/updateRightFooter.js";
import { state, setStatus } from "../state.js";
import { notifyRunner } from "../channel/notifyRunner.js";

function populatePackageSelect(selectEl) {
    const options = TALLY_PACKAGES.map((pkg) => {
        const opt = document.createElement("option");
        opt.value = pkg.name;
        opt.textContent = `${pkg.name}@${pkg.version} — ${pkg.hint}`;
        return opt;
    });
    selectEl.replaceChildren(...options);
}

export function onAddPackageDep() {
    const selectEl = document.getElementById("packageDepSelectId");
    const btn = document.getElementById("addPackageDepButtonId");
    if (!selectEl || !btn) return;

    populatePackageSelect(selectEl);

    btn.addEventListener("click", async () => {
        if (!state.selectedFile) return;
        const pkg = TALLY_PACKAGES.find((item) => item.name === selectEl.value);
        if (!pkg) return;

        try {
            const parsed = JSON.parse(state.editor.getValue());
            parsed.dependencies = parsed.dependencies && typeof parsed.dependencies === "object"
                ? parsed.dependencies
                : {};
            parsed.dependencies[pkg.name] = pkg.version;

            const updated = JSON.stringify(parsed, null, 2);
            state.editor.setValue(updated);
            await putFile(state.selectedFile, updated);
            updateRightFooter({ fileName: state.selectedFile, content: updated, language: "json" });
            setStatus(`Added ${pkg.name}@${pkg.version} to ${state.selectedFile}`);
            notifyRunner("FILE_SAVED", { path: state.selectedFile, dependency: pkg.name });
        } catch (err) {
            setStatus(`Add dependency failed: ${err.message}`);
        }
    });
}
