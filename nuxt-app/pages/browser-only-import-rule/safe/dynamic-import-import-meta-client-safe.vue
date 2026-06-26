<template><div>dynamic import import.meta.client safe</div></template>
<script setup>
if (import.meta.client) {
  import('vue3-apexcharts').then((module) => console.log(module))
}
</script>
