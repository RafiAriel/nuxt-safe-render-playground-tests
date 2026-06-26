<template><p>onMounted viewport safe</p></template>
<script setup>
import { onMounted } from 'vue'

onMounted(() => {
  console.log(window.innerWidth)
})
</script>
