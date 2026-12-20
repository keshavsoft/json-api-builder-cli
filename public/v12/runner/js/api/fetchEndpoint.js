export async function fetchEndpoint(routePath) {
    const response = await fetch("/api/runner/fetch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: routePath })
    });
    return response.json();
}
