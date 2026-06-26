<script setup>
const isClient = computed(() => import.meta.client)
</script>
<template><p v-if="isClient">client</p></template>
