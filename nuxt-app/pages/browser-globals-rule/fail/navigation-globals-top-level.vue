<template>
  <div>navigation globals unsafe</div>
</template>

<script setup>
// EXPECTED:
// Runtime SSR error: location/history is not defined
// Extension diagnostics: NUXT_SSR_BROWSER_GLOBAL
// Range values: location, history

const href = location.href;
history.pushState({}, '', '/browser-globals-rule/fail/navigation-globals-top-level');

console.log(href);
</script>
