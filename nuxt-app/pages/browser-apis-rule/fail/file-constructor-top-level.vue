<template><div>File constructor unsafe</div></template>
<script setup>
const upload = new File(['hello'], 'hello.txt')
console.log(upload)
</script>
