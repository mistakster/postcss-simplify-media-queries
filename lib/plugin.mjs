import { simplifyRules } from "./simplifyRule.mjs";

/**
 * A PostCSS plugin to remove redundant parts of the media description
 */
const plugin = (opts = {}) => {
  return {
    postcssPlugin: 'postcss-simplify-media-queries',
    AtRule: {
      media(rule) {
        const result = simplifyRules(rule.params);

        if (rule.nodes && /^\(\s*min-width\s*:\s*0\s*\)$/i.test(result)) {
          rule.replaceWith(rule.nodes);
        } else if (result !== rule.params) {
          rule.params = result;
        }
      }
    }
  }
};

plugin.postcss = true;

export default plugin;
