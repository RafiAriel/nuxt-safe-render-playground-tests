<template>
  <ClientOnly>
    <input id="client-only" />
    <template #fallback><input :id="`fallback-${Math.random()}`" /></template>
  </ClientOnly>
</template>
