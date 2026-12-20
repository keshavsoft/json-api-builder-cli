export async function deleteFile(relPath) {
    const response = await fetch(`/api/file?path=${encodeURIComponent(relPath)}`, {
        method: "DELETE"
    });
    const data = await response.json();
    if (!response.ok || !data.ok) throw new Error(data.error || `HTTP ${response.status}`);
    return data;
}
