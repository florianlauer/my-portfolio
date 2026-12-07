// Mirrors the marker projection in cobe 2 (`re`/`ee` in its bundle) for a square canvas with
// scale 1, no offset and flatten 0, because cobe exposes no hit-testing.
const GLOBE_RADIUS = 0.8;
/** Markers sit on the surface, so none pokes out past the edge from the far side. */
export const MARKER_ELEVATION = 0;

export type GlobeAngles = { phi: number; theta: number };

export type NormalizedCanvasPoint = { x: number; y: number; visible: boolean };

export function projectLocation(
  [latitude, longitude]: readonly [latitude: number, longitude: number],
  { phi, theta }: GlobeAngles,
): NormalizedCanvasPoint {
  const lat = (latitude * Math.PI) / 180;
  const lng = (longitude * Math.PI) / 180 - Math.PI;
  const radius = GLOBE_RADIUS + MARKER_ELEVATION;
  const px = -Math.cos(lat) * Math.cos(lng) * radius;
  const py = Math.sin(lat) * radius;
  const pz = Math.cos(lat) * Math.sin(lng) * radius;

  const x = Math.cos(phi) * px + Math.sin(phi) * pz;
  const z = Math.cos(phi) * pz - Math.sin(phi) * px;
  const y = Math.cos(theta) * py - Math.sin(theta) * z;
  const depth = Math.sin(theta) * py + Math.cos(theta) * z;

  return {
    x: (x + 1) / 2,
    y: (1 - y) / 2,
    visible: depth >= 0 || Math.hypot(x, y) >= GLOBE_RADIUS,
  };
}

export function phiFacing(longitude: number): number {
  return (3 * Math.PI) / 2 - (longitude * Math.PI) / 180;
}
