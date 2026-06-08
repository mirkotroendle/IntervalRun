/**
 * Haversine formula: calculates distance between two GPS coordinates in meters.
 */
export function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Earth radius in meters
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Calculate speed in km/h from two GPS points and a time delta.
 * @param distanceMeters distance in meters
 * @param timeDeltaSeconds time difference in seconds
 * @returns speed in km/h
 */
export function calcSpeedKmh(distanceMeters: number, timeDeltaSeconds: number): number {
  if (timeDeltaSeconds <= 0) return 0;
  return (distanceMeters / timeDeltaSeconds) * 3.6;
}

/**
 * Given an array of GPS points (with timestamps), calculate average speed in km/h.
 */
export interface GpsPoint {
  latitude: number;
  longitude: number;
  timestamp: number; // ms since epoch
}

export function calcAverageSpeed(points: GpsPoint[]): number {
  if (points.length < 2) return 0;
  let totalDistance = 0;
  for (let i = 1; i < points.length; i++) {
    totalDistance += haversineDistance(
      points[i - 1].latitude,
      points[i - 1].longitude,
      points[i].latitude,
      points[i].longitude
    );
  }
  const totalTimeSeconds =
    (points[points.length - 1].timestamp - points[0].timestamp) / 1000;
  if (totalTimeSeconds <= 0) return 0;
  return (totalDistance / totalTimeSeconds) * 3.6;
}

/**
 * Calculate total distance from GPS points in meters.
 */
export function calcTotalDistance(points: GpsPoint[]): number {
  if (points.length < 2) return 0;
  let totalDistance = 0;
  for (let i = 1; i < points.length; i++) {
    totalDistance += haversineDistance(
      points[i - 1].latitude,
      points[i - 1].longitude,
      points[i].latitude,
      points[i].longitude
    );
  }
  return totalDistance;
}

/**
 * Formats a speed in km/h to a Pace string (min/km), e.g. "5:30"
 */
export function formatPace(speedKmh: number): string {
  if (speedKmh <= 0.1) return "--:--";
  const paceFloat = 60 / speedKmh;
  const minutes = Math.floor(paceFloat);
  let seconds = Math.round((paceFloat - minutes) * 60);
  
  // Handle edge case where rounding seconds goes to 60
  let finalMinutes = minutes;
  if (seconds === 60) {
    seconds = 0;
    finalMinutes += 1;
  }
  
  if (finalMinutes > 99) return ">99:59"; // Max sensible pace
  
  const secondsStr = seconds < 10 ? `0${seconds}` : `${seconds}`;
  return `${finalMinutes}:${secondsStr}`;
}
