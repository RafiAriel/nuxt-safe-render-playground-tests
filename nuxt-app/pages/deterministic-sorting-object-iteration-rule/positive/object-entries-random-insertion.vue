<script setup>
const source = Math.random() > 0.5 ? { a: 1, b: 2 } : { b: 2, a: 1 }
const entries = Object.entries(source)
</script>
<template><p v-for="entry in entries" :key="entry[0]">{{ entry[0] }}</p></template>
