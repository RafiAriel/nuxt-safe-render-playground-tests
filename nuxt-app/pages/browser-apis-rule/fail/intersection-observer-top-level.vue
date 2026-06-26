<template><div>IntersectionObserver unsafe</div></template>
<script setup>
const observer = new IntersectionObserver(() => {})
console.log(observer)
</script>
