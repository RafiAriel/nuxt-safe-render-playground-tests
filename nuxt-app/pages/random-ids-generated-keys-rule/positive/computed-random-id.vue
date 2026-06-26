<script setup>
const inputId = computed(() => `input-${Math.random()}`)
</script>
<template><input :id="inputId" /></template>
