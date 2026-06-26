<script setup>
const items = [{ id: 1, name: 'Alpha' }, { id: 2, name: 'Beta' }]
const orderedItems = [...items].sort(() => Date.now() % 2 === 0 ? 1 : -1)
</script>
<template><p v-for="item in orderedItems" :key="item.id">{{ item.name }}</p></template>
