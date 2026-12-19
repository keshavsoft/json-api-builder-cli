#!/usr/bin/env node
import { startServer } from "../src/v1/index.js";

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

const rootDir = process.cwd();
const port = parsePort(process.argv.slice(2));

startServer({ rootDir, port }).catch((err) => {
    console.error("Failed to start json-api-builder-cli:", err.message);
    process.exit(1);
});
