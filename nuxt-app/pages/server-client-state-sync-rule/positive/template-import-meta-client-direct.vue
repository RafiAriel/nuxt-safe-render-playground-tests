<script setup>
const directMode = import.meta.client ? 'client' : 'server'
</script>
<template><p>{{ directMode }}</p></template>
