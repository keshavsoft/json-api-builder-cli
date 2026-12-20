const CHANNEL_NAME = "json-api-builder-cli";
const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(CHANNEL_NAME) : null;

export function notifyRunner(type, payload = {}) {
    if (!channel) return;
    channel.postMessage({
        type,
        time: new Date().toLocaleTimeString(),
        ...payload
    });
}
