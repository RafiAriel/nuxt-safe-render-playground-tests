<script setup>
const keys = Object.keys({ a: 1, b: 2 })
</script>
<template><p v-for="key in keys" :key="key">{{ key }}</p></template>
