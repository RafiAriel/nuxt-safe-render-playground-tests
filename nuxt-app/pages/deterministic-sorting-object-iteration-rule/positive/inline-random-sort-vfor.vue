<script setup>
const items = [{ id: 1, name: 'Alpha' }, { id: 2, name: 'Beta' }, { id: 3, name: 'Gamma' }]
</script>
<template><p v-for="item in [...items].sort(() => Math.random() - 0.5)" :key="item.id">{{ item.name }}</p></template>
