import { LatLngTuple } from '../models/building.models';

const EARTH_RADIUS = 6378137;

const projectToMeters = ([lat, lng]: LatLngTuple): [number, number] => {
  const x = (lng * Math.PI * EARTH_RADIUS) / 180;
  const y =
    Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * EARTH_RADIUS;

  return [x, y];
};

export const polygonAreaInSquareMeters = (polygon: LatLngTuple[]): number => {
  if (polygon.length < 3) {
    return 0;
  }

  let area = 0;
  for (let index = 0; index < polygon.length; index += 1) {
    const [x1, y1] = projectToMeters(polygon[index]);
    const [x2, y2] = projectToMeters(polygon[(index + 1) % polygon.length]);
    area += x1 * y2 - x2 * y1;
  }

  return Math.round(Math.abs(area) / 2);
};
