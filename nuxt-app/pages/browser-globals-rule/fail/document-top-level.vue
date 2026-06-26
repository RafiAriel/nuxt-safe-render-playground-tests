<template>
  <div>document top-level unsafe</div>
</template>

<script setup>
// EXPECTED:
// Runtime SSR error: document is not defined
// Extension diagnostic: NUXT_SSR_BROWSER_GLOBAL
// Range value: document

const title = document.title;
console.log(title);
</script>
