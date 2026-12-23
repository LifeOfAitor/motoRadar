import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

import appConfig from '../../../app.json';
import { mapStyles } from '../mapStyle';
import { resolveTheme } from '../preference';
import { NOTIFICATION_COLOR, roadSign, themes, type Colors } from '../tokens';

/** WCAG relative luminance of a #rrggbb colour. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const AA_TEXT = 4.5;

/** Every text/background pair used in the screens. */
const TEXT_PAIRS: [keyof Colors, keyof Colors][] = [
  ['text', 'background'],
  ['text', 'surface'],
  ['text', 'alertBackground'],
  ['textSecondary', 'background'],
  ['textSecondary', 'surface'],
  ['textSecondary', 'alertBackground'],
  ['danger', 'surface'],
  ['onAccent', 'accent'],
  ['onRadar', 'radar'],
  ['onDanger', 'danger'],
];

describe.each(Object.values(themes))('theme $name', ({ name, colors, map }) => {
  it.each(TEXT_PAIRS)('%s on %s meets AA', (text, background) => {
    expect(contrast(colors[text], colors[background])).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it('keeps map labels readable', () => {
    expect(contrast(map.label, map.land)).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it('leaves road shields with their own dark digits', () => {
    const shields = mapStyles[name].layers.filter((layer) => layer.id.includes('shield'));
    expect(shields.length).toBeGreaterThan(0);
    for (const shield of shields) expect(shield.paint ?? {}).not.toHaveProperty('text-color');
  });

  it('repaints every map layer with the theme colours', () => {
    const allowed = new Set(Object.values(map));
    for (const layer of mapStyles[name].layers) {
      const paint = (layer.paint ?? {}) as Record<string, unknown>;
      for (const [property, value] of Object.entries(paint)) {
        if (property.endsWith('color')) expect(allowed).toContain(value);
      }
    }
  });
});

it('keeps the speed-limit sign readable', () => {
  expect(contrast(roadSign.digits, roadSign.face)).toBeGreaterThanOrEqual(AA_TEXT);
});

it('uses the same notification colour in app.json', () => {
  expect(JSON.stringify(appConfig.expo.plugins)).toContain(`"color":"${NOTIFICATION_COLOR}"`);
});

describe('resolveTheme', () => {
  it.each([
    ['auto', 'dark', 'rice'],
    ['auto', 'light', 'diorama'],
    ['auto', null, 'diorama'],
    ['dark', 'light', 'rice'],
    ['light', 'dark', 'diorama'],
  ] as const)('%s with the phone in %s → %s', (preference, system, expected) => {
    expect(resolveTheme(preference, system)).toBe(expected);
  });
});

describe('screens', () => {
  const root = join(__dirname, '../../..');
  const files = ['App.tsx', ...readdirSync(join(root, 'src/ui')).map((file) => `src/ui/${file}`)];

  it.each(files)('%s has no loose colours', (file) => {
    const source = readFileSync(join(root, file), 'utf8');
    expect(source.match(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/gi)).toBeNull();
  });

  it.each(files)('%s only uses the two font weights', (file) => {
    const source = readFileSync(join(root, file), 'utf8');
    const weights = [...source.matchAll(/fontWeight: '(\w+)'/g)].map((match) => match[1]);
    expect(weights.filter((weight) => weight !== '400' && weight !== '600')).toEqual([]);
  });
});
