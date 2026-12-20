export function syncContextBands(relPath = "") {
    const fileName = relPath.split("/").pop() || "";
    const packageBand = document.getElementById("packageBandId");
    const endpointsBand = document.getElementById("endpointsBandId");

    if (packageBand) {
        packageBand.hidden = fileName !== "package.json";
    }
    if (endpointsBand) {
        endpointsBand.hidden = fileName !== "endpoints.js" && fileName !== "end-points.js";
    }
}
