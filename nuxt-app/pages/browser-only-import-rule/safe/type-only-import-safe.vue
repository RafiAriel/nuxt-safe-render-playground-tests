<template><div>type-only browser-only import safe</div></template>
<script setup lang="ts">
import type ChartType from 'vue3-apexcharts'

const label = 'type-only import'
console.log(label as string)
</script>
