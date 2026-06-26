<script setup>
const source = Math.random() > 0.5 ? { a: 1, b: 2 } : { b: 2, a: 1 }
const keys = Object.keys(source)
</script>
<template><p v-for="key in keys" :key="key">{{ key }}</p></template>
