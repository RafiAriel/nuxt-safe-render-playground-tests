<template>
  <div>viewport and media globals unsafe</div>
</template>

<script setup>
// EXPECTED:
// Runtime SSR error: one of these globals is not defined
// Extension diagnostics: NUXT_SSR_BROWSER_GLOBAL
// Range values: innerWidth, innerHeight, devicePixelRatio, scrollX, scrollY, matchMedia, window

const width = innerWidth;
const height = innerHeight;
const ratio = devicePixelRatio;
const scrollLeft = scrollX;
const scrollTop = scrollY;
const media = matchMedia('(min-width: 768px)');
const windowWidth = window.innerWidth;

console.log(width, height, ratio, scrollLeft, scrollTop, media.matches, windowWidth);
</script>
