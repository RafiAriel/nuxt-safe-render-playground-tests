<script setup>
const items = [{ id: 1, name: 'Alpha' }, { id: 2, name: 'Beta' }]
</script>
<template><p v-for="item in [...items].sort(() => new Date().getMilliseconds() > 500 ? 1 : -1)" :key="item.id">{{ item.name }}</p></template>
