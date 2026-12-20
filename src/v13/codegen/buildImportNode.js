/**
 * Builds an ESTree default import declaration node.
 */
export function buildImportNode(localName, importPath) {
    return {
        type: "ImportDeclaration",
        specifiers: [
            {
                type: "ImportDefaultSpecifier",
                local: { type: "Identifier", name: localName }
            }
        ],
        source: { type: "Literal", value: importPath, raw: JSON.stringify(importPath) }
    };
}
