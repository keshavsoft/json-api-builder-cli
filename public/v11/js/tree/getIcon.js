export function getIcon(label, type) {
    if (type === "directory") return "📁";
    if (label === "package.json") return "📦";
    if (label === "app.js") return "🚀";
    if (label === "routes.js") return "🔀";
    if (label === "endpoints.js" || label === "end-points.js") return "⚡";
    return "📄";
}
