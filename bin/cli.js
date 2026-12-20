#!/usr/bin/env node
import { startServer as startV1 } from "../src/v1/index.js";
import { startServer as startV2 } from "../src/v2/index.js";
import { startServer as startV3 } from "../src/v3/index.js";
import { startServer as startV4 } from "../src/v4/index.js";
import { startServer as startV5 } from "../src/v5/index.js";
import { startServer as startV6 } from "../src/v6/index.js";
import { startServer as startV7 } from "../src/v7/index.js";
import { startServer as startV8 } from "../src/v8/index.js";
import { startServer as startV9 } from "../src/v9/index.js";
import { startServer as startV10 } from "../src/v10/index.js";
import { startServer as startV11 } from "../src/v11/index.js";
import { startServer as startV12 } from "../src/v12/index.js";
import { startServer as startV13 } from "../src/v13/index.js";

function parsePort(argv) {
    const portFlagIndex = argv.findIndex((arg) => arg === "--port" || arg === "-p");
    if (portFlagIndex !== -1 && argv[portFlagIndex + 1]) {
        const parsed = Number(argv[portFlagIndex + 1]);
        if (Number.isInteger(parsed) && parsed >= 0 && parsed <= 65535) {
            return parsed;
        }
    }
    const inlineFlag = argv.find((arg) => arg.startsWith("--port="));
    if (inlineFlag) {
        const parsed = Number(inlineFlag.split("=")[1]);
        if (Number.isInteger(parsed) && parsed >= 0 && parsed <= 65535) {
            return parsed;
        }
    }
    return 3000;
}

const args = process.argv.slice(2);
const rootDir = process.cwd();
const port = parsePort(args);

let start = startV13;
if (args.includes("--v1")) {
    start = startV1;
} else if (args.includes("--v2")) {
    start = startV2;
} else if (args.includes("--v3")) {
    start = startV3;
} else if (args.includes("--v4")) {
    start = startV4;
} else if (args.includes("--v5")) {
    start = startV5;
} else if (args.includes("--v6")) {
    start = startV6;
} else if (args.includes("--v7")) {
    start = startV7;
} else if (args.includes("--v8")) {
    start = startV8;
} else if (args.includes("--v9")) {
    start = startV9;
} else if (args.includes("--v10")) {
    start = startV10;
} else if (args.includes("--v11")) {
    start = startV11;
} else if (args.includes("--v12")) {
    start = startV12;
}

start({ rootDir, port }).catch((err) => {
    console.error("Failed to start json-api-builder-cli:", err.message);
    process.exit(1);
});
