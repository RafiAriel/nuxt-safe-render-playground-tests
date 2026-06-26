<template><div>onMounted Browser APIs safe</div></template>
<script setup>
import { onMounted } from 'vue'

onMounted(() => {
  const observer = new ResizeObserver(() => {})
  const socket = new WebSocket('wss://example.com')
  console.log(observer, socket)
})
</script>
