<template>
  <div>window top-level unsafe</div>
</template>

<script setup>
// EXPECTED:
// Runtime SSR error: window is not defined
// Extension diagnostic: NUXT_SSR_BROWSER_GLOBAL
// Range value: window

const width = window.innerWidth;
console.log(width);
</script>
