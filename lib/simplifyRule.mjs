import postcss from 'postcss';
import { List, parse, generate } from 'css-tree';

// features where the stricter of two bounds makes the other one redundant
const BOUND_FEATURE = /^(min|max)-(width|height|device-width|device-height|resolution)$/;
const NOT_A_MEDIA_TYPE = ['not', 'only', 'and', 'or'];

const lower = string => string.toLowerCase();
const isIdentifier = (node, ...names) => node?.type === 'Identifier' && names.includes(lower(node.name));

function parseQuery(query) {
  let failed = false;

  try {
    const ast = parse(query, {
      context: 'mediaQuery',
      onParseError: () => {
        failed = true;
      }
    });

    return failed ? null : ast;
  } catch {
    // the syntax is unknown to the parser, so there is nothing safe to do
    return null;
  }
}

/**
 * Splits "[not | only] type and feature and feature" into the prefix and the features.
 * Returns null for any other shape
 */
function splitQuery(nodes) {
  const start = nodes.findIndex(node => node.type !== 'Identifier');

  if (start < 0) {
    return null;
  }

  const prefix = nodes.slice(0, start);
  const hasModifier = isIdentifier(prefix[0], 'not', 'only');
  const typed = hasModifier ? prefix.slice(1) : prefix;
  const isValidPrefix = prefix.length === 0 || (
    typed.length === 2
    && !isIdentifier(typed[0], ...NOT_A_MEDIA_TYPE)
    && isIdentifier(typed[1], 'and')
  );
  const rest = nodes.slice(start);
  const isValidRest = rest.length % 2 === 1 && rest.every((node, i) => (
    i % 2 === 0 ? node.type === 'MediaFeature' : isIdentifier(node, 'and')
  ));

  if (!isValidPrefix || !isValidRest) {
    return null;
  }

  // "all and" says nothing, unless there is "not" or "only" before it
  const dropsAll = !hasModifier && isIdentifier(prefix[0], 'all');

  return {
    prefix: dropsAll ? [] : prefix,
    dropsAll,
    features: rest.filter((_, i) => i % 2 === 0)
  };
}

function areComparable(features) {
  const name = lower(features[0].name);
  const units = new Set();

  const sameBound = features.every(({ name: otherName, value }) => {
    if (lower(otherName) !== name) {
      return false;
    }

    if (value?.type === 'Dimension') {
      units.add(lower(value.unit));
      return true;
    }

    // zero is the only number which needs no unit
    return value?.type === 'Number' && Number(value.value) === 0;
  });

  return BOUND_FEATURE.test(name) && sameBound && units.size <= 1;
}

function stricter(feature1, feature2) {
  const value1 = Number(feature1.value.value);
  const value2 = Number(feature2.value.value);
  const isMin = lower(feature1.name).startsWith('min-');

  return (isMin ? value2 > value1 : value2 < value1) ? feature2 : feature1;
}

function simplifyQuery(query) {
  const ast = parseQuery(query);
  const parts = ast && splitQuery(ast.children.toArray());

  if (!parts) {
    return query;
  }

  const { prefix, dropsAll } = parts;
  let { features } = parts;

  if (features.length > 1 && areComparable(features)) {
    features = [features.reduce(stricter)];
  } else if (!dropsAll) {
    return query;
  }

  const children = [
    ...prefix,
    ...features.flatMap((feature, i) => (i ? [{ type: 'Identifier', name: 'and' }, feature] : [feature]))
  ];
  ast.children = new List().fromArray(children);

  return generate(ast);
}

/**
 * Removes the redundant parts of a media query list. Whatever cannot be simplified
 * without changing the meaning is returned as it was
 * @param {string} input
 * @returns {string}
 */
export function simplifyRules(input) {
  const queries = postcss.list.comma(input);
  const simplified = queries.map(simplifyQuery);
  const changed = simplified.some((query, i) => query !== queries[i]);

  return changed ? simplified.join(', ') : input;
}
