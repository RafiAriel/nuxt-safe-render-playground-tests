<template>
  <ClientOnly>
    <p>client only</p>
    <template #fallback>{{ Math.random() }}</template>
  </ClientOnly>
</template>
