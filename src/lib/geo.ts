/**
 * Calculate bearing (direction) from point A to point B
 * Returns degrees 0-360 where 0=North, 90=East, 180=South, 270=West
 */
export function calculateBearing(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  const dLon = toRad(lon2 - lon1);
  const y = Math.sin(dLon) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);

  const bearing = toDeg(Math.atan2(y, x));
  return (bearing + 360) % 360;
}

/**
 * Calculate distance between two GPS coordinates in meters
 * Uses Haversine formula
 */
export function calculateGpsDistance(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const R = 6371000; // Earth radius in meters
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Determine if GPS accuracy is good enough for bearing calculation.
 * Both devices need decent accuracy, and they need to be far enough
 * apart that the bearing is meaningful relative to the error.
 */
export function isGpsBearingReliable(
  accuracy1: number | null,
  accuracy2: number | null,
  gpsDistance: number
): boolean {
  const maxAccuracy = 8;
  if (!accuracy1 || !accuracy2) return false;
  if (accuracy1 > maxAccuracy || accuracy2 > maxAccuracy) return false;
  const combinedError = accuracy1 + accuracy2;
  // GPS distance must be at least 3x combined error for reliable bearing
  return gpsDistance > combinedError * 3 && gpsDistance > 15;
}