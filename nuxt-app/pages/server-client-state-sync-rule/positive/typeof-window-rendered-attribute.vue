<script setup>
const label = typeof window !== 'undefined' ? 'client' : 'server'
</script>
<template><p :data-mode="label">mode</p></template>
