<template>
  <svg :width="tamanho" :height="tamanho" viewBox="0 0 28 28" aria-hidden="true" focusable="false">
    <rect x="3" y="5" width="22" height="4" :fill="cor" />
    <rect x="3" y="12" width="16" height="4" :fill="corFila" />
    <rect x="3" y="19" width="10" height="4" :fill="corFila" />
  </svg>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ tamanho?: number; cor?: string; corFila?: string }>(), {
  tamanho: 28,
  cor: '#ffffff',
  corFila: '#7c9ab0',
});
</script>
