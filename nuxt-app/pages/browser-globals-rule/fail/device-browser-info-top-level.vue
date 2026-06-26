<template>
  <div>device browser info globals unsafe</div>
</template>

<script setup>
// EXPECTED:
// Runtime SSR error: navigator/clientInformation is not defined
// Extension diagnostics: NUXT_SSR_BROWSER_GLOBAL
// Range values: navigator, clientInformation

const userAgent = navigator.userAgent;
const clientInfo = clientInformation;

console.log(userAgent, clientInfo);
</script>
