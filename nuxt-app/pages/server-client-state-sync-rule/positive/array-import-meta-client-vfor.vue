<script setup>
const items = ref(import.meta.client ? ['client'] : ['server'])
</script>
<template><p v-for="item in items" :key="item">{{ item }}</p></template>
