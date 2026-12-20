/**
 * Computes `blankLinesBefore` metadata matching the simple Hono file layout.
 */
export function buildBlankLines(ast) {
    return ast.body.map((stmt, idx) => {
        if (idx === 0) return 0;
        const prev = ast.body[idx - 1];
        if (prev.type === "ImportDeclaration" && stmt.type === "ImportDeclaration") {
            return 0;
        }
        if (stmt.type === "ExportDefaultDeclaration") {
            return 1;
        }
        if (prev.type === "ImportDeclaration" && stmt.type !== "ImportDeclaration") {
            return 1;
        }
        if (prev.type !== stmt.type) {
            return 1;
        }
        return 0;
    });
}
