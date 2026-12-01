// Map configuration for Jerusalem tour stops.
// Based on actual GPS coordinates of stops in Jerusalem
// Longitude range: 34.7292 to 35.2374 (0.5082 degrees)
// Latitude range: 31.7749 to 32.0567 (0.2818 degrees)
export const JERUSALEM_MAP = {
  width: 1000,
  height: 600,
  minLon: 34.72,
  maxLat: 32.08,
  kx: 1965, // 1000 / 0.5082
  ky: 2130, // 600 / 0.2818
  pad: 40,
  outline: "",
};
