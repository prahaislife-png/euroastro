// Shared map geometry: the Europe bounding box and a simple projection
// (equirectangular, true to scale at 52 degrees north).
export const EUROPE_BOX = { west: -25, east: 45, south: 33.5, north: 72 };
const K = 20;
const COS = Math.cos((52 * Math.PI) / 180);
export const MAP_WIDTH = Math.round((EUROPE_BOX.east - EUROPE_BOX.west) * COS * K);
export const MAP_HEIGHT = Math.round((EUROPE_BOX.north - EUROPE_BOX.south) * K);

export function project(lon: number, lat: number): [number, number] {
  return [
    Math.round((lon - EUROPE_BOX.west) * COS * K * 10) / 10,
    Math.round((EUROPE_BOX.north - lat) * K * 10) / 10,
  ];
}

export function pathFromLonLat(points: [number, number][], close = false): string {
  let d = "";
  for (let i = 0; i < points.length; i++) {
    const [x, y] = project(points[i][0], points[i][1]);
    d += `${i === 0 ? "M" : "L"}${x} ${y}`;
  }
  return close ? d + "Z" : d;
}
