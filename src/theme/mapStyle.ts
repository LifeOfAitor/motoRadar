import type { StyleSpecification } from '@maplibre/maplibre-react-native';

import positron from './positron.json';
import { themes, type MapColors, type ThemeName } from './tokens';

/** First match wins: layer id → colour role. */
const FILL_AND_LINE_ROLES: [RegExp, keyof MapColors][] = [
  [/^(water|waterway)$/, 'water'],
  [/^(park|landcover_wood)$/, 'park'],
  [/^building$/, 'building'],
  [/casing/, 'roadCasing'],
  [/^(highway_(path|minor)|aeroway)/, 'roadMinor'],
  [/^(highway|tunnel)/, 'road'],
  [/^(railway|boundary)/, 'rail'],
];

/**
 * OpenFreeMap's Positron style repainted with the theme's colours. Only colours
 * change; the style is bundled, so the map needs the network just for tiles.
 */
function paintMap(map: MapColors): StyleSpecification {
  const layers = positron.layers.map((layer) => {
    if (layer.type === 'background') return { ...layer, paint: { 'background-color': map.land } };
    if (layer.id.includes('shield')) return layer; // black digits on a white sign, as on the road
    if (layer.type === 'symbol') {
      return { ...layer, paint: { ...layer.paint, 'text-color': map.label, 'text-halo-color': map.labelHalo } };
    }
    const role = FILL_AND_LINE_ROLES.find(([pattern]) => pattern.test(layer.id))?.[1] ?? 'land';
    const paint: Record<string, unknown> = { ...layer.paint, [`${layer.type}-color`]: map[role] };
    if ('fill-outline-color' in paint) paint['fill-outline-color'] = map.roadCasing;
    return { ...layer, paint };
  });
  return { ...positron, layers } as unknown as StyleSpecification;
}

export const mapStyles: Record<ThemeName, StyleSpecification> = {
  rice: paintMap(themes.rice.map),
  diorama: paintMap(themes.diorama.map),
};
