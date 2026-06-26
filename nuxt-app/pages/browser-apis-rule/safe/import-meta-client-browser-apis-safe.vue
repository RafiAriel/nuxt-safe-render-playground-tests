<template><div>import.meta.client Browser APIs safe</div></template>
<script setup>
if (import.meta.client) {
  const file = new File(['hello'], 'hello.txt')
  const reader = new FileReader()
  console.log(file, reader)
}
</script>
