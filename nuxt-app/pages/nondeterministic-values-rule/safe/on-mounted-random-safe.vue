<template><p>onMounted random safe</p></template>
<script setup>
import { onMounted } from 'vue'

onMounted(() => {
  const id = Math.random()
  console.log(id)
})
</script>
