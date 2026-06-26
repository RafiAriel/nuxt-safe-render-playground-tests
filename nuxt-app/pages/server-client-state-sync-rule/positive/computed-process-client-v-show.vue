<script setup>
const isClient = computed(() => process.client)
</script>
<template><p v-show="isClient">client</p></template>
