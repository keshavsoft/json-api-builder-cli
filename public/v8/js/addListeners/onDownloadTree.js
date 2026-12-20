import { state, setStatus } from "../state.js";

export function onDownloadTree() {
    document.getElementById("downloadTreeButtonId")?.addEventListener("click", () => {
        const text = JSON.stringify(state.treeJson ?? {}, null, 2);
        const blob = new Blob([text], { type: "application/json;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "tree.json";
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        setStatus("Downloaded tree.json.");
    });
}
