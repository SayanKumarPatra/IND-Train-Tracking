import type { Coordinates, TrainRouteStop } from '@/src/types/railway';

/**
 * Simplified geographic polygon outline of India ([lng, lat])
 * used strictly for the zero-cost offline fallback schematic map when no
 * external MapLibre vector tile style URL is configured.
 */
export const INDIA_OUTLINE_COORDS: [number, number][] = [
  [74.0, 35.5], [75.8, 36.1], [77.6, 35.4], [79.1, 34.4], [78.8, 32.8],
  [79.5, 31.3], [80.8, 30.2], [81.6, 28.8], [83.5, 27.5], [85.8, 26.8],
  [88.1, 26.9], [89.0, 26.2], [89.9, 26.6], [91.8, 26.8], [93.6, 27.6],
  [95.8, 28.2], [97.1, 27.8], [96.2, 26.4], [95.0, 25.2], [94.3, 23.6],
  [93.2, 22.0], [92.3, 23.7], [91.2, 23.3], [90.8, 25.1], [89.8, 25.3],
  [88.9, 24.4], [88.6, 22.2], [88.0, 21.6], [87.1, 21.5], [85.6, 19.7],
  [83.9, 18.2], [82.3, 16.9], [80.5, 15.8], [80.2, 13.8], [79.9, 11.8],
  [79.1, 9.6],  [77.6, 8.1],  [76.8, 8.4],  [75.8, 11.0], [74.5, 13.4],
  [73.5, 15.9], [72.8, 18.6], [72.7, 21.2], [71.4, 20.9], [69.4, 22.2],
  [68.4, 23.6], [70.2, 24.5], [71.0, 26.8], [72.8, 28.0], [74.4, 30.2],
  [74.7, 32.0], [73.9, 33.9], [74.0, 35.5],
];

export const MAP_BOUNDS = {
  minLng: 66.5,
  maxLng: 98.5,
  minLat: 6.5,
  maxLat: 37.0,
};

export function projectToSvg(
  coords: Coordinates,
  width: number,
  height: number,
  padding = 24
): { x: number; y: number } {
  const usableW = width - padding * 2;
  const usableH = height - padding * 2;
  const x =
    padding +
    ((coords.lng - MAP_BOUNDS.minLng) / (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng)) * usableW;
  const y =
    padding +
    ((MAP_BOUNDS.maxLat - coords.lat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat)) * usableH;
  return { x, y };
}

/**
 * Modular train route interpolation engine helper.
 * Computes interpolated coordinate, bearing, and active segment from route stops.
 */
export function interpolateAlongRoute(
  route: TrainRouteStop[],
  progress: number
): {
  coordinates: Coordinates;
  bearingDeg: number;
  segmentIndex: number;
  previousStop: TrainRouteStop;
  nextStop: TrainRouteStop;
} {
  const clamped = Math.max(0, Math.min(1, progress));
  if (route.length === 0) {
    const fallback: TrainRouteStop = {
      stopNumber: 1,
      stationCode: 'NDLS',
      stationName: 'New Delhi',
      coordinates: { lng: 77.2197, lat: 28.6429 },
      scheduledArrival: '06:00',
      scheduledDeparture: '06:00',
      haltMinutes: 0,
      distanceKm: 0,
      day: 1,
      platformPlaceholder: 'PF 1',
    };
    return {
      coordinates: fallback.coordinates,
      bearingDeg: 0,
      segmentIndex: 0,
      previousStop: fallback,
      nextStop: fallback,
    };
  }
  if (route.length === 1) {
    return {
      coordinates: route[0].coordinates,
      bearingDeg: 0,
      segmentIndex: 0,
      previousStop: route[0],
      nextStop: route[0],
    };
  }

  const totalDist = Math.max(1, route[route.length - 1].distanceKm);
  const targetDist = clamped * totalDist;

  let segIdx = 0;
  for (let i = 0; i < route.length - 1; i++) {
    if (targetDist >= route[i].distanceKm && targetDist <= route[i + 1].distanceKm) {
      segIdx = i;
      break;
    }
    if (i === route.length - 2) segIdx = i;
  }

  const from = route[segIdx];
  const to = route[segIdx + 1];
  const segLen = Math.max(1, to.distanceKm - from.distanceKm);
  const t = Math.max(0, Math.min(1, (targetDist - from.distanceKm) / segLen));

  const lng = from.coordinates.lng + (to.coordinates.lng - from.coordinates.lng) * t;
  const lat = from.coordinates.lat + (to.coordinates.lat - from.coordinates.lat) * t;
  const bearingRad = Math.atan2(
    to.coordinates.lng - from.coordinates.lng,
    to.coordinates.lat - from.coordinates.lat
  );
  const bearingDeg = ((bearingRad * 180) / Math.PI + 360) % 360;

  return {
    coordinates: { lng, lat },
    bearingDeg,
    segmentIndex: segIdx,
    previousStop: from,
    nextStop: to,
  };
}
