<script setup>
const items = [{ label: 'éclair' }, { label: 'apple' }]
</script>
<template>
  <p v-for="item in items.sort((a, b) => a.label.localeCompare(b.label))" :key="item.label">{{ item.label }}</p>
</template>
