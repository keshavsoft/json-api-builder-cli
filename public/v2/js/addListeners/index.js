import bindings from "./bindings.json" with { type: "json" };
import actions from "./actions.js";

const startFunc = ({ editors }, container = document.body) => {
    actions.setContext({ editors });

    for (const binding of bindings) {
        container.addEventListener(binding.event, (event) => {
            const matched = event.target?.closest?.(binding.selector);
            if (!matched) {
                return;
            }
            const handler = actions[binding.action];
            if (typeof handler === "function") {
                handler(event, matched);
            }
        });
    }
};

export default startFunc;
