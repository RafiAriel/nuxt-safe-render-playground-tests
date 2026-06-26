<script setup>
const mode = ref(import.meta.client ? 'client' : 'server')
</script>
<template><p>{{ mode }}</p></template>
