<template>
  <div>cross-file named import unsafe</div>
</template>

<script setup>
// EXPECTED:
// Runtime SSR behavior: supporting information only
// Extension diagnostic: NUXT_SSR_BROWSER_GLOBAL
// Range value: readWidth

import { readWidth } from './helpers/namedExport';

const width = readWidth();

console.log(width);
</script>
