export async function fetchFile(relPath) {
    const response = await fetch(`/api/file?path=${encodeURIComponent(relPath)}`);
    const data = await response.json();
    if (!response.ok || !data.ok) throw new Error(data.error || `HTTP ${response.status}`);
    return data;
}
