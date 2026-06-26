<script setup>
const items = [{ id: 'a', label: 'Alpha' }, { id: 'b', label: 'Beta' }]
</script>
<template><p v-for="item in items" :key="item.id">{{ item.label }}</p></template>
