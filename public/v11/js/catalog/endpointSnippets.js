export const ENDPOINT_SNIPPETS = [
    {
        id: "masters.ledger",
        label: "tally-masters · Ledger",
        build: () => [
            'import { Hono } from "hono";',
            'import { Ledger } from "tally-masters";',
            "",
            "const hono = new Hono();",
            "",
            'hono.get("/", async (c) => {',
            "    try {",
            "        const data = await Ledger();",
            "        return c.json(data);",
            "    } catch (err) {",
            "        return c.json({ ok: false, error: err.message }, 502);",
            "    }",
            "});",
            "",
            "export default hono;"
        ].join("\n")
    },
    {
        id: "masters.stockItem",
        label: "tally-masters · StockItem",
        build: () => [
            'import { Hono } from "hono";',
            'import { StockItem } from "tally-masters";',
            "",
            "const hono = new Hono();",
            "",
            'hono.get("/", async (c) => {',
            "    try {",
            "        const data = await StockItem();",
            "        return c.json(data);",
            "    } catch (err) {",
            "        return c.json({ ok: false, error: err.message }, 502);",
            "    }",
            "});",
            "",
            "export default hono;"
        ].join("\n")
    },
    {
        id: "masters.unit",
        label: "tally-masters · Unit",
        build: () => [
            'import { Hono } from "hono";',
            'import { Unit } from "tally-masters";',
            "",
            "const hono = new Hono();",
            "",
            'hono.get("/", async (c) => {',
            "    try {",
            "        const data = await Unit();",
            "        return c.json(data);",
            "    } catch (err) {",
            "        return c.json({ ok: false, error: err.message }, 502);",
            "    }",
            "});",
            "",
            "export default hono;"
        ].join("\n")
    }
];
