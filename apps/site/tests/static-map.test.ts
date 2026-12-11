import { describe, expect, it } from 'vitest';
import { MAP_LAYERS, MAP_PLACES, MAP_VIEW } from '../src/lib/eskisehirMap';
import { inMapView, mapPoint } from '../src/lib/startups';

describe('static Eskişehir map', () => {
  it('places a venture in the city centre inside the drawing', () => {
    const p = mapPoint({ lat: 39.7767, lng: 30.5206 });
    expect(p).not.toBeNull();
    expect(inMapView(p!)).toBe(true);
  });

  it('keeps ventures without coordinates or far away off the map', () => {
    expect(mapPoint({ lat: null, lng: 30.52 })).toBeNull();
    expect(inMapView(mapPoint({ lat: 41.0082, lng: 28.9784 })!)).toBe(false);
  });

  it('has every landmark inside the view and every base layer drawn', () => {
    for (const p of Object.values(MAP_PLACES)) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThanOrEqual(MAP_VIEW.width);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThanOrEqual(MAP_VIEW.height);
    }
    for (const d of Object.values(MAP_LAYERS)) expect(d).toMatch(/^M/);
  });
});
