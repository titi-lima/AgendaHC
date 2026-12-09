<template>
  <div class="inline-flex flex-col items-end gap-1" :aria-label="descricao" role="img">
    <p class="whitespace-nowrap text-sm leading-none">
      <span :class="acima ? 'text-acima-ink' : 'text-ink'" class="font-mono font-semibold">{{ espera }}</span>
      <span class="text-xs text-ink-muted"> de {{ limite }} dias</span>
      <span v-if="acima" class="ml-1.5 rounded-sm bg-acima px-1 font-mono text-[10px] font-semibold uppercase leading-4 text-white">acima</span>
    </p>
    <span class="relative block h-2 w-28 rounded-[1px] bg-faixa" aria-hidden="true">
      <span class="absolute inset-y-0 left-0 rounded-l-[1px] bg-faixa-ref" :style="{ width: `${zona}%` }"></span>
      <span :class="acima ? 'bg-acima' : 'bg-ink'" class="absolute -top-1 h-4 w-0.5" :style="{ left: `calc(${marcador}% - 1px)` }"></span>
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ espera: number; limite: number }>();

const escala = computed(() => Math.max(props.limite * 1.5, 1));
const zona = computed(() => (props.limite / escala.value) * 100);
const marcador = computed(() => Math.min(props.espera / escala.value, 1) * 100);
const acima = computed(() => props.espera > props.limite);
const descricao = computed(() =>
  `Espera de ${props.espera} dias para um limite de ${props.limite}${acima.value ? ', acima do limite' : ''}`,
);
</script>
