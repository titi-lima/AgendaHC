<template>
  <div class="relative h-screen overflow-hidden md:flex">
    <a
      href="#conteudo-principal"
      class="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:font-bold focus:text-acao focus:ring-2 focus:ring-acao"
    >
      Pular para o conteúdo
    </a>
    <div class="bg-paper-sidebar text-gray-100 flex justify-between md:hidden shrink-0">
      <router-link to="/fila" class="block p-4 text-white font-bold">{{ SYSTEM_TITLE }}</router-link>
      <button @click="sidebarOpen = !sidebarOpen" class="p-4 focus:outline-none focus:bg-paper-active-link" aria-label="Abrir menu">
        <Bars3Icon class="h-6 w-6" />
      </button>
    </div>

    <aside
      :class="[
        sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        isCollapsed ? 'md:w-[72px]' : 'md:w-56'
      ]"
      class="bg-paper-sidebar text-gray-200 pt-5 pb-2 px-2 absolute inset-y-0 left-0 transform md:relative md:translate-x-0 transition-all duration-200 ease-out z-20 h-full shrink-0 flex flex-col justify-between"
    >
      <div>
        <button
          type="button"
          @click="toggleSidebar"
          title="Recolher / expandir o menu"
          class="w-full text-left text-white flex items-center gap-3 px-3 mb-5 rounded hover:bg-paper-active-link/60 py-1.5 transition-colors"
        >
          <MarcaAgendaHC class="shrink-0" />
          <span v-if="!isCollapsed" class="text-lg font-bold leading-tight tracking-tight select-none">
            {{ SYSTEM_TITLE }}
            <span class="block text-xs font-medium text-[#a9b8c4] tracking-normal">Central de Marcação</span>
          </span>
        </button>

        <nav class="space-y-0.5" aria-label="Navegação principal">
          <router-link
            v-for="item in navegacao"
            :key="item.to"
            v-show="authStore.pode(item.permissao)"
            :to="item.to"
            :title="isCollapsed ? item.rotulo : ''"
            :class="[isCollapsed ? 'justify-center px-2' : 'px-3']"
            class="flex items-center gap-3 py-2 rounded-md text-sm font-medium text-[#c9d3db] transition-colors duration-150 hover:bg-paper-active-link hover:text-white"
          >
            <component :is="item.icone" class="h-5 w-5 shrink-0" />
            <span v-if="!isCollapsed" class="truncate">{{ item.rotulo }}</span>
          </router-link>
        </nav>
      </div>

      <div v-if="!isCollapsed" class="px-3 pt-3 pb-1 border-t border-white/10 text-xs text-[#8a9cab] mt-auto">
        <p class="font-semibold text-[#c9d3db] truncate">{{ APP_NAME }}</p>
        <p class="text-xs truncate">Versão <span class="font-mono">{{ APP_VERSION }}</span> | HC-UFPE</p>
      </div>
      <div v-else class="px-2 pt-3 pb-1 border-t border-white/10 text-[10px] text-center text-gray-400 mt-auto">
        v{{ APP_VERSION }}
      </div>
    </aside>

    <div class="flex-1 flex flex-col bg-paper-bg overflow-hidden h-full min-w-0">
      <header class="flex justify-between items-center px-6 h-14 bg-surface border-b border-line shrink-0">
        <h1 class="text-xl font-bold tracking-tight text-ink">{{ $route.meta.titulo || $route.name }}</h1>
        <div>
          <router-link v-if="!authStore.isAuthenticated" to="/login">
            <Button variant="primary">
              <template #icon>
                <ArrowRightOnRectangleIcon class="h-5 w-5" />
              </template>
              Entrar
            </Button>
          </router-link>
          <ProfileDropdown v-else />
        </div>
      </header>
      <main id="conteudo-principal" tabindex="-1" class="flex-1 min-h-0 overflow-y-auto focus:outline-none">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import {
  QueueListIcon,
  ChartBarIcon,
  AdjustmentsHorizontalIcon,
  Cog6ToothIcon,
  Bars3Icon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/vue/24/outline';
import ProfileDropdown from '../components/ProfileDropdown.vue';
import MarcaAgendaHC from '../components/MarcaAgendaHC.vue';
import Button from '../components/Button.vue';
import { useAuthStore } from '../stores/auth';
import { APP_VERSION, APP_NAME, SYSTEM_TITLE, fetchSystemConfig } from '../config/version';

const sidebarOpen = ref(false);
const isCollapsed = ref(false);

const route = useRoute();
const authStore = useAuthStore();

const navegacao = [
  { to: '/fila', rotulo: 'Fila de marcação', icone: QueueListIcon, permissao: 'fila.ver' },
  { to: '/painel', rotulo: 'Painel da gestão', icone: ChartBarIcon, permissao: 'painel.ver' },
  { to: '/regras', rotulo: 'Regras de prioridade', icone: AdjustmentsHorizontalIcon, permissao: 'regras.ver' },
  { to: '/configuracoes', rotulo: 'Usuários e perfis', icone: Cog6ToothIcon, permissao: 'usuarios.gerenciar' },
];

const toggleSidebar = () => {
  isCollapsed.value = !isCollapsed.value;
};

watch(() => route.path, () => {
  sidebarOpen.value = false;
});

onMounted(fetchSystemConfig);
</script>
