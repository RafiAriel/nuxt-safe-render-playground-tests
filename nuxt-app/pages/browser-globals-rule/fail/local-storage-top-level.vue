<template>
  <div>localStorage top-level unsafe</div>
</template>

<script setup>
// EXPECTED:
// Runtime SSR error: localStorage is not defined
// Extension diagnostic: NUXT_SSR_BROWSER_GLOBAL
// Range value: localStorage

const theme = localStorage.getItem('theme');
console.log(theme);
</script>
