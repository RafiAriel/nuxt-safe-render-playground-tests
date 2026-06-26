<template><div>dynamic import onMounted safe</div></template>
<script setup>
import { onMounted } from 'vue'

onMounted(async () => {
  const leaflet = await import('leaflet')
  console.log(leaflet)
})
</script>
