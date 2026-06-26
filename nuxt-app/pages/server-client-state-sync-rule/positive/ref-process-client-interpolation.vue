<script setup>
const mode = ref(process.client ? 'client' : 'server')
</script>
<template><p>{{ mode }}</p></template>
