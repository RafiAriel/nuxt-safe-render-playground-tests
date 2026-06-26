<script setup>
const clientMode = import.meta.client ? 'client' : 'server'
</script>
<template>
  <ClientOnly>
    <p>{{ clientMode }}</p>
  </ClientOnly>
</template>
