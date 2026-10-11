/** @type {import('eslint').Rule.RuleModule} */
const rule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow SQL execution functions",
    },
    schema: [],
  },
  create(context) {
    const banned = ["execute_sql", "rpc", "raw", "query", "exec"];

    return {
      ImportDeclaration(node) {
        for (const spec of node.specifiers) {
          if (
            spec.type === "ImportSpecifier" &&
            banned.includes(spec.imported.name)
          ) {
            context.report({
              node: spec,
              message: `Importing '${spec.imported.name}' is forbidden for security`,
            });
          }
        }
      },
      CallExpression(node) {
        if (
          node.callee.type === "Identifier" &&
          banned.includes(node.callee.name)
        ) {
          context.report({
            node,
            message: `Calling '${node.callee.name}' is forbidden for security`,
          });
        }
      },
    };
  },
};

export default rule;
