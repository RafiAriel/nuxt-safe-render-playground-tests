<template><div>WebSocket unsafe</div></template>
<script setup>
const socket = new WebSocket('wss://example.com')
console.log(socket)
</script>
