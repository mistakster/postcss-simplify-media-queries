import { it, expect } from 'vitest';
import { simplifyRules } from '../lib/simplifyRule.mjs';

it('should return simple media description as is', () => {
  expect(simplifyRules('(min-width:200px)'))
    .toBe('(min-width:200px)');
});

it('should work for multiple media descriptions', () => {
  expect(simplifyRules('(min-width:200px) and (min-width:400px)'))
    .toBe('(min-width:400px)');
});

it('should find greatest media descriptions', () => {
  expect(simplifyRules('(min-width:200px) and (min-width:300px) and (min-width:400px)'))
    .toBe('(min-width:400px)');

  expect(simplifyRules('(min-width:300px) and (min-width:400px) and (min-width:200px)'))
    .toBe('(min-width:400px)');

  expect(simplifyRules('(min-width:400px) and (min-width:200px) and (min-width:300px)'))
    .toBe('(min-width:400px)');
});

it('should allow a media description with 0', () => {
  expect(simplifyRules('(min-width:200px) and (min-width:0)'))
    .toBe('(min-width:200px)');
});

it('skip mixed media descriptions', () => {
  expect(simplifyRules('(min-width:200px) and (min-width:40rem)'))
    .toBe('(min-width:200px) and (min-width:40rem)');
});

it('skip print media descriptions', () => {
  expect(simplifyRules('print and (min-width:200px)'))
    .toBe('print and (min-width:200px)');
});

it('should keep the media type', () => {
  expect(simplifyRules('screen and (min-width:200px)'))
    .toBe('screen and (min-width:200px)');
  expect(simplifyRules('screen and (min-width:200px) and (min-width:400px)'))
    .toBe('screen and (min-width:400px)');
  expect(simplifyRules('print and (min-width:200px) and (min-width:400px)'))
    .toBe('print and (min-width:400px)');
});

it('skip non-"min-width" media descriptions', () => {
  expect(simplifyRules('(min-width:200px) and (max-width:399.98px)'))
    .toBe('(min-width:200px) and (max-width:399.98px)');
});

it('should work with max-width correctly', () => {
  expect(simplifyRules('(max-width:199.98px) and (max-width:399.98px)'))
    .toBe('(max-width:199.98px)');
});

it('should skip CSS4 syntax', () => {
  expect(simplifyRules('(30em <= width <= 50em)'))
    .toBe('(30em <= width <= 50em)');

  expect(simplifyRules('(width >= 50em) and (width >= 80em)'))
    .toBe('(width >= 50em) and (width >= 80em)');
});

it.each([
  ['not screen and (min-width:200px) and (min-width:400px)', 'not screen and (min-width:400px)'],
  ['only screen and (min-width:200px) and (min-width:400px)', 'only screen and (min-width:400px)'],
  ['SCREEN and (min-width:200px) and (min-width:400px)', 'SCREEN and (min-width:400px)'],
  ['all and (min-width:200px) and (min-width:400px)', '(min-width:400px)'],
  ['not all and (min-width:200px) and (min-width:400px)', 'not all and (min-width:400px)']
])('should keep what changes the meaning: %s', (input, output) => {
  expect(simplifyRules(input)).toBe(output);
});

it.each([
  ['print, (min-width:200px) and (min-width:400px)', 'print, (min-width:400px)'],
  ['(min-width:100px) and (min-width:200px), (max-width:50px) and (max-width:40px)', '(min-width:200px), (max-width:40px)'],
  ['screen and (max-width:100px), print and (orientation:landscape)', 'screen and (max-width:100px), print and (orientation:landscape)']
])('should simplify each query of a list on its own: %s', (input, output) => {
  expect(simplifyRules(input)).toBe(output);
});

it.each([
  ['(min-height:400px) and (min-height:200px)', '(min-height:400px)'],
  ['(max-height:200px) and (max-height:400px)', '(max-height:200px)'],
  ['(min-resolution:2dppx) and (min-resolution:1dppx)', '(min-resolution:2dppx)'],
  ['(max-resolution:1dppx) and (max-resolution:2dppx)', '(max-resolution:1dppx)'],
  ['(min-device-width:400px) and (min-device-width:200px)', '(min-device-width:400px)'],
  ['(MIN-WIDTH:400PX) and (min-width:200px)', '(MIN-WIDTH:400PX)'],
  ['(max-width:0) and (max-width:100px)', '(max-width:0)']
])('should keep the stricter bound: %s', (input, output) => {
  expect(simplifyRules(input)).toBe(output);
});

it.each([
  '(width:200px) and (width:400px)',
  '(min-foo:200px) and (min-foo:400px)',
  'screen and (hover)',
  '(color) and (min-color:8)',
  '(--foo) and (min-width:200px)',
  '(min-width:calc(1px * 400))',
  '(width = 400px)',
  '(not (min-width:200px)) and (min-width:400px)',
  '((min-width:200px) or (max-width:100px)) and (min-width:50px)',
  '(min-width:$bp)',
  '(min-width:200px) and',
  '(min-width:1px) and foo',
  '(min-width:1px) (min-width:2px) and (min-width:3px)',
  'not (min-width:200px) and (min-width:400px)'
])('should leave as is: %s', input => {
  expect(simplifyRules(input)).toBe(input);
});
