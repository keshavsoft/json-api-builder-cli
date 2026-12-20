export function getNodeAtPath(treeJson, relPath) {
    if (!relPath) return treeJson;
    let current = treeJson;
    for (const part of relPath.split("/").filter(Boolean)) {
        if (!current || typeof current !== "object" || Array.isArray(current)) {
            return null;
        }
        current = current[part];
    }
    return current;
}
