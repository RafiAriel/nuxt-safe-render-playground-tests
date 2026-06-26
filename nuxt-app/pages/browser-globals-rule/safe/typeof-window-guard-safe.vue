<template>
  <div>typeof window guard safe</div>
</template>

<script setup>
// EXPECTED:
// Runtime SSR error: none
// Extension diagnostic: none

if (typeof window !== 'undefined') {
  const width = window.innerWidth;
  console.log(width);
}
</script>
