<template><div>ResizeObserver unsafe</div></template>
<script setup>
const observer = new ResizeObserver(() => {})
console.log(observer)
</script>
