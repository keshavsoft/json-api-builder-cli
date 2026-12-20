import { generate } from "astring";

/**
 * Renders an ESTree Program AST using its matching `*.layout.json` spacing rules.
 */
export function renderTemplate(estree, layout = {}) {
    const indent = layout.indent ?? "  ";
    const lineEnd = layout.lineEnd ?? "\n";
    const leadingBlankLines = layout.leadingBlankLines ?? 0;
    const trailingNewline = layout.trailingNewline ?? false;
    const blankLinesBefore = Array.isArray(layout.blankLinesBefore) ? layout.blankLinesBefore : [];

    const body = Array.isArray(estree?.body) ? estree.body : [];
    const chunks = [];

    if (leadingBlankLines > 0) {
        chunks.push(lineEnd.repeat(leadingBlankLines));
    }

    for (let i = 0; i < body.length; i++) {
        const node = body[i];
        const gap = blankLinesBefore[i] ?? 0;
        if (i > 0) {
            chunks.push(lineEnd.repeat(gap + 1));
        }
        chunks.push(generate(node, { indent, lineEnd }).trimEnd());
    }

    let output = chunks.join("");
    if (trailingNewline && !output.endsWith(lineEnd)) {
        output += lineEnd;
    }
    return output;
}
