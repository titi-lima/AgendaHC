<template>
  <div class="grid min-h-screen w-full lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
    <section class="flex flex-col justify-between bg-paper-sidebar px-10 py-10 text-white">
      <div class="flex items-center gap-3">
        <MarcaAgendaHC :tamanho="36" />
        <div>
          <p class="text-xl font-bold leading-tight">AgendaHC</p>
          <p class="text-sm text-[#a9b8c4]">Central de Marcação de Exames</p>
        </div>
      </div>
      <dl class="mt-16 hidden max-w-sm border-t border-white/15 text-sm lg:block">
        <div class="flex justify-between gap-4 border-b border-white/15 py-3">
          <dt class="text-[#a9b8c4]">Hospital</dt>
          <dd class="text-right font-medium">Hospital das Clínicas da UFPE</dd>
        </div>
        <div class="flex justify-between gap-4 border-b border-white/15 py-3">
          <dt class="text-[#a9b8c4]">Fonte das solicitações</dt>
          <dd class="text-right font-medium">AGHU</dd>
        </div>
        <div class="flex justify-between gap-4 border-b border-white/15 py-3">
          <dt class="text-[#a9b8c4]">Versão</dt>
          <dd class="text-right font-mono font-medium">{{ APP_VERSION }}</dd>
        </div>
      </dl>
      <p class="mt-10 text-xs text-[#8a9cab]">{{ DEPARTMENT_NAME }}</p>
    </section>

    <section class="flex items-center justify-center bg-surface px-6 py-12">
      <form @submit.prevent="entrar" class="w-full max-w-sm space-y-5" novalidate>
        <h1 class="text-2xl font-bold tracking-tight text-ink">Entrar</h1>
        <label class="block">
          <span class="text-sm font-semibold text-ink">Usuário de rede</span>
          <input
            v-model="usuario"
            autocomplete="username"
            required
            type="text"
            class="mt-1.5 block w-full rounded-md border border-campo bg-surface px-3 py-2.5 text-ink focus:border-acao focus:outline-none focus:ring-2 focus:ring-acao/25"
          />
        </label>
        <label class="block">
          <span class="text-sm font-semibold text-ink">Senha</span>
          <span class="relative mt-1.5 block">
            <input
              v-model="senha"
              autocomplete="current-password"
              required
              :type="senhaVisivel ? 'text' : 'password'"
              class="block w-full rounded-md border border-campo bg-surface px-3 py-2.5 pr-11 text-ink focus:border-acao focus:outline-none focus:ring-2 focus:ring-acao/25"
            />
            <button
              type="button"
              @click="senhaVisivel = !senhaVisivel"
              :aria-label="senhaVisivel ? 'Esconder senha' : 'Mostrar senha'"
              class="absolute inset-y-0 right-0 flex items-center px-3 text-ink-muted hover:text-ink"
            >
              <component :is="senhaVisivel ? EyeSlashIcon : EyeIcon" class="h-5 w-5" aria-hidden="true" />
            </button>
          </span>
        </label>
        <label class="flex items-center gap-2 text-sm text-ink">
          <input v-model="lembrar" type="checkbox" class="h-4 w-4 accent-[var(--color-acao)]" />
          Manter conectado neste computador
        </label>
        <p v-if="erro" class="rounded-md bg-separar-bg px-3 py-2 text-sm font-semibold text-separar-ink" role="alert">{{ erro }}</p>
        <button
          type="submit"
          :disabled="carregando || !usuario || !senha"
          class="w-full rounded-md bg-acao px-4 py-2.5 font-semibold text-white hover:bg-acao-hover disabled:opacity-60"
        >
          {{ carregando ? 'Entrando…' : 'Entrar' }}
        </button>
      </form>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { EyeIcon, EyeSlashIcon } from '@heroicons/vue/20/solid';
import { useAuthStore } from '../stores/auth';
import MarcaAgendaHC from '../components/MarcaAgendaHC.vue';
import { APP_VERSION, DEPARTMENT_NAME } from '../config/version';

const usuario = ref('');
const senha = ref('');
const lembrar = ref(false);
const senhaVisivel = ref(false);
const erro = ref('');
const carregando = ref(false);

const router = useRouter();
const authStore = useAuthStore();

async function entrar() {
  carregando.value = true;
  erro.value = '';
  try {
    await authStore.login(usuario.value, senha.value, lembrar.value);
    await router.push(authStore.rotaInicial());
  } catch (e: any) {
    const detalhe = e?.response?.data?.detail;
    erro.value = e?.response?.status === 401 ? 'Usuário ou senha incorretos.' : detalhe || 'Não foi possível entrar. Tente de novo.';
  } finally {
    carregando.value = false;
  }
}
</script>
