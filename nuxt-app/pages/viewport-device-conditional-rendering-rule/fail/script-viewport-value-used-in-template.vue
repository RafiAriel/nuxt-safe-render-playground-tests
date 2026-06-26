<script setup>
const isDesktop = window.innerWidth > 1024
</script>
<template><p v-if="isDesktop">desktop</p></template>
