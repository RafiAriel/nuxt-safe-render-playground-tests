<template><p>onMounted generated id safe</p></template>
<script setup>
import { onMounted } from 'vue'

onMounted(() => {
  const id = `client-${Math.random()}`
  console.log(id)
})
</script>
