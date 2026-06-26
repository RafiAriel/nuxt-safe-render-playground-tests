<template><button @click="shuffle">shuffle</button></template>
<script setup>
const items = [{ id: 1 }, { id: 2 }]
function shuffle() {
  console.log([...items].sort(() => Math.random() - 0.5))
}
</script>
