<template><button @click="createId">create id</button></template>
<script setup>
function createId() {
  const id = Math.random()
  console.log(id)
}
</script>
