<script setup>
const date = new Date()
</script>
<template><p>{{ new Intl.DateTimeFormat().format(date) }}</p></template>
