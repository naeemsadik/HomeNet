/**
 * Jest runs the tests as CommonJS, where import() needs an experimental Node
 * flag. In tests it becomes a require() behind a promise. Metro never sees this.
 */
const importAsRequire = ({ template }) => {
  const load = template.expression("Promise.resolve().then(() => ({ __esModule: true, ...require(PATH) }))");
  return {
    visitor: {
      CallExpression(path) {
        if (path.node.callee.type === "Import") path.replaceWith(load({ PATH: path.node.arguments[0] }));
      },
    },
  };
};

// Expo's default (what Metro uses when no config exists), written out so
// babel-jest can transform the tests too.
module.exports = function (api) {
  const test = api.cache.using(() => process.env.NODE_ENV === "test");
  return {
    presets: ["babel-preset-expo"],
    plugins: test ? [importAsRequire] : [],
  };
};
