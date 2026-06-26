<script setup>
const date = new Date('2026-01-01T00:00:00.000Z')
</script>
<template><p>{{ date.toLocaleString('en-US', { timeZone: 'UTC' }) }}</p></template>
