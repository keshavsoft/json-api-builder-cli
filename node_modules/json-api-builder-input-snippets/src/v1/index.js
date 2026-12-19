import appImport from "./app/import.estree.json" with { type: "json" };
import appMount from "./app/mount.estree.json" with { type: "json" };

import routesImport from "./routes/import.estree.json" with { type: "json" };
import routesMount from "./routes/mount.estree.json" with { type: "json" };

import endPointsImport from "./end-points/import.estree.json" with { type: "json" };
import endPointsMount from "./end-points/mount.estree.json" with { type: "json" };

const v1 = Object.freeze({
    version: "v1",
    snippets: {
        app: {
            import: appImport,
            mount: appMount
        },
        routes: {
            import: routesImport,
            mount: routesMount
        },
        endPoints: {
            import: endPointsImport,
            mount: endPointsMount
        }
    }
});

export default v1;
