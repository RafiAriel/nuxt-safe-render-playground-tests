<template><div>mapbox import unsafe</div></template>
<script setup>
import mapboxgl from 'mapbox-gl'

if (import.meta.server) {
  console.log('server render still loaded module')
}
console.log(mapboxgl)
</script>
