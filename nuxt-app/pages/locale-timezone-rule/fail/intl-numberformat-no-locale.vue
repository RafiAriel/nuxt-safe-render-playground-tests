<script setup>
const amount = 123456.78
</script>
<template><p>{{ new Intl.NumberFormat().format(amount) }}</p></template>
