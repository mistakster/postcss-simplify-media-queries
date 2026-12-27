import { it, expect } from 'vitest';
import { createRequire } from 'node:module';
import postcss from 'postcss';
import plugin from "../lib/plugin.mjs";

function process(css) {
  return postcss([plugin])
    .process(css, { from: undefined })
    .then(result => result.css);
}

it('should work', async () => {
  // language=CSS
  const css = `
      @media (min-width: 200px) and (min-width: 400px) {
          .example {
              padding: 0;
          }
      }
  `;

  await expect(process(css)).resolves.toMatchSnapshot();
});

it('should process (min-width: 0)', async () => {
  // language=CSS
  const css = `
      @media (min-width: 200px) and (min-width: 0) {
          .example {
              padding: 0;
          }
      }
  `;

  await expect(process(css)).resolves.toMatchSnapshot();
});

it('should completely remove useless (min-width: 0)', async () => {
  // language=CSS
  const css = `
      @media (min-width: 0) {
          .example {
              padding: 0;
          }
      }
  `;

  await expect(process(css)).resolves.toMatchSnapshot();
});

it('should parse multiple media queries', async () => {
  // language=CSS
  const css = `
      @media screen and (-ms-high-contrast: none), (-ms-high-contrast: active) {
          .example {
              padding: 0;
          }
      }
  `;

  await expect(process(css)).resolves.toMatchSnapshot();
});

it.each([
  '@charset "utf-8";',
  '@import "a.css";',
  '@page :first{}',
  '@layer a.b{}',
  '@supports selector(:has(a)){}',
  '@custom-media --a (min-width:200px) and (min-width:400px);',
  '@container card (min-width:200px) and (min-width:400px){a{b:c}}',
  '@container (min-width:0){a{b:c}}',
  '@media screen, (min-width: 0){a{b:c}}'
])('should not touch: %s', async css => {
  await expect(process(css)).resolves.toBe(css);
});

it('should handle the at-rule name in any case', async () => {
  await expect(process('@MEDIA (min-width:200px) and (min-width:400px){a{b:c}}'))
    .resolves.toBe('@MEDIA (min-width:400px){a{b:c}}');
});

it('should unwrap (min-width: 0) combined with "all"', async () => {
  await expect(process('a{@media all and (min-width:0){b:c}}')).resolves.toBe('a{b:c}');
});

it('should work when loaded with require()', async () => {
  const required = createRequire(import.meta.url)('../index.mjs');

  await expect(postcss([required]).process('a{}', { from: undefined }).then(r => r.css))
    .resolves.toBe('a{}');
});
