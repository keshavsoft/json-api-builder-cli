export async function fetchTree() {
    const response = await fetch("/api/tree");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
}
