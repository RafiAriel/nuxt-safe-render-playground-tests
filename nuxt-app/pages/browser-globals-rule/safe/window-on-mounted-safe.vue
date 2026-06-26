<template>
  <div>window onMounted safe</div>
</template>

<script setup>
import { onMounted } from 'vue';

// EXPECTED:
// Runtime SSR error: none
// Extension diagnostic: none

onMounted(() => {
  const width = window.innerWidth;
  const viewportWidth = innerWidth;
  const media = matchMedia('(min-width: 768px)');

  requestAnimationFrame(() => {
    console.log(width, viewportWidth, media.matches);
  });
});
</script>
