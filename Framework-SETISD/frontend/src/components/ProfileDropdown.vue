<template>
  <div class="relative">
    <button
      type="button"
      @click="aberto = !aberto"
      :aria-expanded="aberto"
      aria-haspopup="menu"
      class="flex items-center gap-2 rounded-md px-2 py-1.5 text-right hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-acao"
    >
      <span>
        <span class="block text-sm font-semibold leading-tight text-ink">{{ nome }}</span>
        <span class="block text-xs leading-tight text-ink-muted">{{ authStore.user?.perfil_rotulo }}<template v-if="authStore.user?.area">, {{ authStore.user.area }}</template></span>
      </span>
      <ChevronDownIcon class="h-4 w-4 text-ink-muted" aria-hidden="true" />
    </button>

    <div v-if="aberto" @click="aberto = false" class="fixed inset-0 z-10"></div>
    <div v-if="aberto" role="menu" class="absolute right-0 z-20 mt-1 w-56 overflow-hidden rounded-md bg-surface ring-1 ring-line shadow-[0_8px_24px_rgba(18,34,46,0.12)]">
      <p class="border-b border-line px-3 py-2 text-xs text-ink-muted">
        Entrou como <span class="font-mono text-ink">{{ authStore.user?.username }}</span>
      </p>
      <button type="button" role="menuitem" @click="sair" class="flex w-full items-center gap-2 px-3 py-2.5 text-sm font-semibold text-ink hover:bg-surface-sunken">
        <ArrowLeftOnRectangleIcon class="h-4 w-4 text-ink-muted" aria-hidden="true" />
        Sair
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowLeftOnRectangleIcon, ChevronDownIcon } from '@heroicons/vue/20/solid';
import { useAuthStore } from '../stores/auth';

const aberto = ref(false);
const router = useRouter();
const authStore = useAuthStore();

const nome = computed(() => authStore.user?.nome || authStore.user?.username || '');

async function sair() {
  aberto.value = false;
  await authStore.logout(router);
}
</script>
