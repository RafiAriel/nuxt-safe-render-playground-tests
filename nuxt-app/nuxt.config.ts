import { fileURLToPath } from "node:url";

const browserOnlyStub = fileURLToPath(
  new URL("./stubs/browser-only-package.ts", import.meta.url),
);

export default defineNuxtConfig({
  ssr: true,
  devtools: { enabled: false },

  // These aliases let the Nuxt playground import browser-only package names
  // without installing or executing the real browser-only packages during tests.
  alias: {
    leaflet: browserOnlyStub,
    "leaflet/dist/leaflet-src.esm": browserOnlyStub,
    "vue3-apexcharts": browserOnlyStub,
    "lottie-web": browserOnlyStub,
    "mapbox-gl": browserOnlyStub,
  },
});
