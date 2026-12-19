const IDENTIFIER_RE = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

const formatKeySegment = (basePath, key) => {
    if (IDENTIFIER_RE.test(key)) {
        return `${basePath}.${key}`;
    }

    return `${basePath}[${JSON.stringify(key)}]`;
};

const parseSegments = (path) => {
    const trimmed = path.trim();
    if (!trimmed.startsWith("$")) return null;

    const segments = [];
    let i = 1;

    while (i < trimmed.length) {
        const ch = trimmed[i];

        if (ch === ".") {
            if (trimmed[i + 1] === ".") return null;
            i += 1;
            let start = i;
            while (i < trimmed.length && trimmed[i] !== "." && trimmed[i] !== "[") {
                i += 1;
            }
            const key = trimmed.slice(start, i);
            if (!key) return null;
            segments.push(key);
            continue;
        }

        if (ch === "[") {
            const closeIdx = trimmed.indexOf("]", i + 1);
            if (closeIdx === -1) return null;
            const raw = trimmed.slice(i + 1, closeIdx).trim();

            if (/^\d+$/.test(raw)) {
                segments.push(Number(raw));
            } else if (
                (raw.startsWith('"') && raw.endsWith('"')) ||
                (raw.startsWith("'") && raw.endsWith("'"))
            ) {
                segments.push(raw.slice(1, -1));
            } else {
                return null;
            }

            i = closeIdx + 1;
            continue;
        }

        return null;
    }

    return segments;
};

const resolvePath = (root, segments) => {
    let current = root;
    for (const seg of segments) {
        if (current === null || typeof current !== "object") {
            return { found: false, value: undefined };
        }
        if (Array.isArray(current)) {
            if (typeof seg !== "number" || seg < 0 || seg >= current.length) {
                return { found: false, value: undefined };
            }
            current = current[seg];
        } else {
            if (!Object.prototype.hasOwnProperty.call(current, seg)) {
                return { found: false, value: undefined };
            }
            current = current[seg];
        }
    }

    return { found: true, value: current };
};

const buildBasePath = (segments) => {
    let path = "$";
    for (const seg of segments) {
        if (typeof seg === "number") {
            path += `[${seg}]`;
        } else {
            path = formatKeySegment(path, seg);
        }
    }
    return path;
};

const describeValue = (value) => {
    if (Array.isArray(value)) {
        return `[${value.length}]`;
    }

    if (value !== null && typeof value === "object") {
        const keyCount = Object.keys(value).length;
        const keyLabel = `${keyCount} ${keyCount === 1 ? "key" : "keys"}`;
        if (typeof value.type === "string") {
            return `${value.type} · ${keyLabel}`;
        }
        return keyLabel;
    }

    if (typeof value === "string") {
        const clipped = value.length > 24 ? `${value.slice(0, 24)}…` : value;
        return JSON.stringify(clipped);
    }

    return String(value);
};

const listChildren = (basePath, node, filter = "") => {
    if (node === null || typeof node !== "object") return [];

    const normalizedFilter = filter.trim().toLowerCase();

    if (Array.isArray(node)) {
        const items = [
            {
                path: `${basePath}[*]`,
                label: `${basePath}[*]`,
                hint: `all ${node.length} items`
            }
        ];

        for (let idx = 0; idx < node.length; idx += 1) {
            const path = `${basePath}[${idx}]`;
            items.push({
                path,
                label: `[${idx}]`,
                hint: describeValue(node[idx])
            });
        }

        return items.filter((item) => {
            if (!normalizedFilter) return true;
            return (
                item.label.toLowerCase().includes(normalizedFilter) ||
                item.hint.toLowerCase().includes(normalizedFilter)
            );
        });
    }

    const keys = Object.keys(node);
    const matchedKeys = keys
        .filter((key) => !normalizedFilter || key.toLowerCase().includes(normalizedFilter))
        .sort((a, b) => {
            if (!normalizedFilter) return 0;
            const aStarts = a.toLowerCase().startsWith(normalizedFilter) ? 0 : 1;
            const bStarts = b.toLowerCase().startsWith(normalizedFilter) ? 0 : 1;
            return aStarts - bStarts;
        });

    return matchedKeys.map((key) => ({
        path: formatKeySegment(basePath, key),
        label: key,
        hint: describeValue(node[key])
    }));
};

const splitForAutocomplete = (rawInput) => {
    const trimmed = rawInput.trim();
    if (!trimmed || trimmed === "$") {
        return { basePath: "$", filter: "", trailingSeparator: true };
    }

    if (!trimmed.startsWith("$")) return null;
    if (trimmed.includes("..") || trimmed.includes("?(")) return null;

    if (trimmed.endsWith(".")) {
        return { basePath: trimmed.slice(0, -1), filter: "", trailingSeparator: true };
    }

    if (trimmed.endsWith("[")) {
        return { basePath: trimmed.slice(0, -1), filter: "", trailingSeparator: true };
    }

    const lastDot = trimmed.lastIndexOf(".");
    const lastBracket = trimmed.lastIndexOf("[");
    const splitIdx = Math.max(lastDot, lastBracket);

    if (splitIdx <= 0) {
        return { basePath: "$", filter: trimmed.slice(1), trailingSeparator: false };
    }

    return {
        basePath: trimmed.slice(0, splitIdx),
        filter: trimmed.slice(splitIdx + 1).replace(/["'\]]$/, ""),
        trailingSeparator: false
    };
};

export const getSuggestions = (rootJson, rawInput) => {
    const parts = splitForAutocomplete(rawInput);
    if (!parts) return [];

    const fullSegments = parseSegments(rawInput);
    if (fullSegments && !parts.trailingSeparator) {
        const exact = resolvePath(rootJson, fullSegments);
        if (exact.found) {
            if (exact.value === null || typeof exact.value !== "object") {
                return [];
            }
            const exactBase = buildBasePath(fullSegments);
            const parentSegments = parseSegments(parts.basePath);
            const parentRes = parentSegments ? resolvePath(rootJson, parentSegments) : { found: false };
            const siblings = parentRes.found ? listChildren(parts.basePath, parentRes.value, parts.filter) : [];
            if (siblings.length <= 1) {
                return listChildren(exactBase, exact.value, "");
            }
            return siblings;
        }
    }

    const baseSegments = parseSegments(parts.basePath);
    if (!baseSegments) return [];

    const resolved = resolvePath(rootJson, baseSegments);
    if (!resolved.found) return [];

    return listChildren(parts.basePath, resolved.value, parts.filter);
};

export default getSuggestions;
