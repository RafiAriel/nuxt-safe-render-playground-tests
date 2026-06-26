<template><button @click="format">format</button></template>
<script setup>
function format() {
  console.log(new Date().toLocaleString())
}
</script>
