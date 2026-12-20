/**
 * Builds an ESTree `<instanceName>.route("<routePath>", <localName>);` statement.
 */
export function buildMountNode(instanceName, routePath, localName) {
    return {
        type: "ExpressionStatement",
        expression: {
            type: "CallExpression",
            callee: {
                type: "MemberExpression",
                computed: false,
                object: { type: "Identifier", name: instanceName },
                property: { type: "Identifier", name: "route" }
            },
            arguments: [
                { type: "Literal", value: routePath, raw: JSON.stringify(routePath) },
                { type: "Identifier", name: localName }
            ],
            optional: false
        }
    };
}
