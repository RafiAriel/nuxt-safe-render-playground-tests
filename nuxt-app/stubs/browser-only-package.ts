const emptyResult = {};

export const Chart = {};

export function map() {
  return emptyResult;
}

export function loadAnimation() {
  return emptyResult;
}

export function createMap() {
  return emptyResult;
}

// Inert stub for browser-only packages used by playground scenarios.
// It prevents the Nuxt runtime from loading real browser-only libraries during tests.
export default {
  Chart,
  map,
  loadAnimation,
  createMap,
};
