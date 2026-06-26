<template><div>cross-file Browser API unsafe</div></template>
<script setup>
import { createResizeObserver } from './helpers/createResizeObserver'

const observer = createResizeObserver()
console.log(observer)
</script>
