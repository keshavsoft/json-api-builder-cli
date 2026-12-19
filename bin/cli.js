#!/usr/bin/env node
import { startServer as startV1 } from "../src/v1/index.js";
import { startServer as startV2 } from "../src/v2/index.js";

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
const useV1 = args.includes("--v1");
const rootDir = process.cwd();
const port = parsePort(args);

const start = useV1 ? startV1 : startV2;

start({ rootDir, port }).catch((err) => {
    console.error("Failed to start json-api-builder-cli:", err.message);
    process.exit(1);
});
