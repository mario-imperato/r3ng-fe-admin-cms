export interface GeoPoint {
  type?: string;
  coordinates?: number[];
  as_lat_long?: string;
}

// Matches a "lat, long" pair: two decimal numbers separated by a comma, latitude first. Decimals
// use a dot (the comma separates the pair), an optional leading minus and spaces around the comma
// are allowed. Shared by any form that lets a user type a point's coordinates.
export const LAT_LONG_PATTERN = /^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?$/;

// Parse a "lat, long" string (latitude first, as a human reads it) into GeoJSON coordinates
// [longitude, latitude] — the order GeoJSON and the backend store. Returns null when the string is
// not two finite numbers, so callers can fall back safely.
export function parseLatLongToLonLat(latLong: string): [number, number] | null {
  const parts = latLong.split(',');
  if (parts.length !== 2) {
    return null;
  }
  const lat = Number(parts[0].trim());
  const long = Number(parts[1].trim());
  if (!Number.isFinite(lat) || !Number.isFinite(long)) {
    return null;
  }
  return [long, lat];
}

// Format GeoJSON coordinates [longitude, latitude] back into a "lat, long" string (latitude first)
// — the inverse of parseLatLongToLonLat, for seeding a coordinate input when editing. Returns ''
// when the input isn't a pair of finite numbers.
export function formatLonLatAsLatLong(coordinates?: number[]): string {
  if (!coordinates || coordinates.length !== 2) {
    return '';
  }
  const [long, lat] = coordinates;
  if (!Number.isFinite(lat) || !Number.isFinite(long)) {
    return '';
  }
  return `${lat}, ${long}`;
}
