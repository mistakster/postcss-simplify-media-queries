# postcss-simplify-media-queries

PostCSS plugin for simplifying media queries by removing redundant parts of the media description.

## Installation

```bash
npm install postcss postcss-simplify-media-queries --save-dev
```

Requires PostCSS 8 and Node.js 22.12 or later. The package is an ES module, and
`require('postcss-simplify-media-queries')` returns the plugin too.

## Usage

### Basic Usage

```javascript
import postcss from 'postcss';
import simplifyMediaQueries from 'postcss-simplify-media-queries';

const css = `
@media (min-width: 200px) and (min-width: 400px) {
  /* styles here */
}
`;

postcss([simplifyMediaQueries])
  .process(css)
  .then((result) => {
    console.log(result.css);
  });
```

### Example

Consider the following input:

```css
@media (min-width: 200px) and (min-width: 400px) {
  /* styles here */
}
```

After applying the postcss-simplify-media-queries plugin, the output will be:

```css
@media (min-width: 400px) {
  /* styles here */
}
```

### What gets simplified

The plugin changes `@media` rules only, and only when the meaning stays the same:

- Repeated bounds of one feature keep the stricter one:
  `(min-width: 200px) and (min-width: 400px)` becomes `(min-width:400px)`.
  It works for `min-` and `max-` with `width`, `height`, `device-width`, `device-height`
  and `resolution`, when the units are the same.
- `all and` is removed. Other media types, `not` and `only` are kept.
- A rule with only `(min-width: 0)` is replaced by its content.
- Each query of a comma-separated list is handled on its own.

Anything else is left as it was, including `or`, `calc()`, range syntax and mixed
features such as `min-width` with `max-width`.

### Options

This plugin doesn’t support any options at the moment

### Test

To run the provided tests for this plugin, use the following command:

```bash
npm test
```

### Contributing

Feel free to contribute to this project. Bug reports, feature requests, and pull requests are welcome.

### History

#### 2.0.0

- *[breaking]* The media type is kept: `screen and (min-width: 200px)` no longer loses `screen`
- *[breaking]* `postcss` is a peer dependency, and Node.js 22.12 or later is required
- Fixed dropping of other queries in a comma-separated list, and of `not` and `only`
- Fixed keeping the wrong bound for features other than `min-width` and `max-width`
- Fixed build failures on `@charset`, `@import`, other at-rules, and queries such as `(hover)`
- Fixed changes to at-rules other than `@media`
- Rules which are not simplified are not reformatted

### License

This project is licensed under the MIT License - see the LICENSE file for details.
