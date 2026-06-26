<script setup>
import { onMounted } from 'vue'
const mode = ref('server')
onMounted(() => {
  mode.value = 'client'
})
</script>
<template><p>{{ mode }}</p></template>
