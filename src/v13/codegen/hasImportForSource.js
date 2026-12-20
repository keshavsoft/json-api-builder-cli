/**
 * Returns true if the Program AST already imports `importPath`.
 */
export function hasImportForSource(ast, importPath) {
    return ast.body.some(
        (stmt) => stmt.type === "ImportDeclaration" && stmt.source?.value === importPath
    );
}
