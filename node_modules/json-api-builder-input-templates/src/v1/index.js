import appSendInput from "./app/sendInput.estree.json" with { type: "json" };
import appSendInputLayout from "./app/sendInput.layout.json" with { type: "json" };
import appSimple from "./app/simple.estree.json" with { type: "json" };
import appSimpleLayout from "./app/simple.layout.json" with { type: "json" };

import routesSendInput from "./routes/sendInput.estree.json" with { type: "json" };
import routesSendInputLayout from "./routes/sendInput.layout.json" with { type: "json" };
import routesSimple from "./routes/simple.estree.json" with { type: "json" };
import routesSimpleLayout from "./routes/simple.layout.json" with { type: "json" };

import endPointsSendInput from "./end-points/sendInput.estree.json" with { type: "json" };
import endPointsSendInputLayout from "./end-points/sendInput.layout.json" with { type: "json" };

const v1 = Object.freeze({
    version: "v1",
    templates: {
        app: {
            sendInput: appSendInput,
            simple: appSimple
        },
        routes: {
            sendInput: routesSendInput,
            simple: routesSimple
        },
        endPoints: {
            sendInput: endPointsSendInput
        }
    },
    layouts: {
        app: {
            sendInput: appSendInputLayout,
            simple: appSimpleLayout
        },
        routes: {
            sendInput: routesSendInputLayout,
            simple: routesSimpleLayout
        },
        endPoints: {
            sendInput: endPointsSendInputLayout
        }
    }
});

export default v1;
