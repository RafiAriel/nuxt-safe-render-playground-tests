<script setup>
const items = [{ id: 2, name: 'Beta' }, { id: 1, name: 'Alpha' }]
const orderedItems = [...items].sort((a, b) => a.id - b.id)
</script>
<template><p v-for="item in orderedItems" :key="item.id">{{ item.name }}</p></template>
