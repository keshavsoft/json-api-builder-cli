export async function getRunnerStatus() {
    const response = await fetch("/api/runner/status");
    const data = await response.json();
    if (!response.ok || !data.ok) throw new Error(data.error || `HTTP ${response.status}`);
    return data;
}
