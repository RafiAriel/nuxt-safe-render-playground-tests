<template>
  <div>import.meta.client guard safe</div>
</template>

<script setup>
// EXPECTED:
// Runtime SSR error: none
// Extension diagnostic: none

if (import.meta.client) {
  const width = innerWidth;
  const media = matchMedia('(min-width: 768px)');
  requestAnimationFrame(() => {
    console.log(width, media.matches);
  });
}
</script>
