<template><div>URL object API unsafe</div></template>
<script setup>
const blob = new Blob(['hello'])
const url = URL.createObjectURL(blob)
console.log(url)
</script>
