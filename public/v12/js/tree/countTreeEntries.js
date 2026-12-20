export function countTreeEntries(treeJson) {
    let folders = 0;
    let files = 0;

    const walk = (node) => {
        for (const value of Object.values(node ?? {})) {
            if (value !== null && typeof value === "object" && !Array.isArray(value)) {
                folders++;
                walk(value);
            } else {
                files++;
            }
        }
    };

    walk(treeJson);
    return { folders, files };
}
