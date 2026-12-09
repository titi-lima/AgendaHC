<template>
  <div class="px-6 py-5 max-w-[1100px] space-y-6">
    <div v-if="erro && !dados" class="rounded-md border border-separar-bg bg-surface p-4 text-sm" role="alert">
      <p class="font-bold text-separar-ink">Não foi possível carregar os usuários.</p>
      <p class="mt-1 text-ink-muted">{{ erro }}</p>
      <button type="button" @click="carregar()" class="mt-3 rounded-md bg-acao px-3 py-1.5 text-sm font-bold text-white hover:bg-acao-hover">Tentar de novo</button>
    </div>

    <template v-else-if="dados">
      <section class="rounded-lg bg-surface ring-1 ring-line overflow-hidden" aria-labelledby="titulo-usuarios">
        <div class="flex flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-3">
          <h2 id="titulo-usuarios" class="text-base font-extrabold text-ink">Usuários</h2>
          <button
            v-if="!novo.aberto"
            type="button"
            @click="novo.aberto = true"
            class="inline-flex items-center gap-1.5 rounded-md ring-1 ring-campo bg-surface px-3 py-1.5 text-sm font-semibold text-ink hover:bg-surface-sunken"
          >
            <UserPlusIcon class="h-4 w-4 text-acao" aria-hidden="true" />
            Cadastrar usuário
          </button>
        </div>

        <form v-if="novo.aberto" @submit.prevent="cadastrar" class="mx-5 mb-4 grid gap-3 rounded-md bg-surface-sunken p-4 ring-1 ring-line sm:grid-cols-[1fr_12rem_10rem_auto] sm:items-end">
          <label class="block">
            <span class="text-xs font-bold text-ink">Login de rede (AD)</span>
            <input v-model="novo.username" required type="text" autocomplete="off" placeholder="nome.sobrenome" class="mt-1 block w-full rounded-md border border-campo bg-surface px-2.5 py-1.5 text-sm text-ink" />
          </label>
          <label class="block">
            <span class="text-xs font-bold text-ink">Perfil</span>
            <select v-model="novo.perfil" class="mt-1 block w-full rounded-md border border-campo bg-surface px-2.5 py-1.5 text-sm text-ink">
              <option v-for="p in dados.perfis" :key="p.perfil" :value="p.perfil">{{ p.rotulo }}</option>
            </select>
          </label>
          <label class="block">
            <span class="text-xs font-bold text-ink">Área</span>
            <input v-model="novo.area" :disabled="novo.perfil !== 'AREA_SOLICITANTE'" :required="novo.perfil === 'AREA_SOLICITANTE'" type="text" placeholder="Nefrologia" class="mt-1 block w-full rounded-md border border-campo bg-surface px-2.5 py-1.5 text-sm text-ink disabled:bg-surface-sunken disabled:text-ink-muted" />
          </label>
          <div class="flex gap-2">
            <button type="submit" :disabled="salvando" class="rounded-md bg-acao px-3 py-1.5 text-sm font-bold text-white hover:bg-acao-hover disabled:opacity-60">Cadastrar</button>
            <button type="button" @click="fecharNovo" class="rounded-md px-3 py-1.5 text-sm font-semibold text-ink-muted hover:text-ink">Cancelar</button>
          </div>
        </form>

        <table class="w-full text-sm">
          <thead class="text-left text-xs font-bold text-ink-muted border-y border-line bg-surface-sunken whitespace-nowrap">
            <tr>
              <th scope="col" class="pl-5 pr-2 py-2">Nome</th>
              <th scope="col" class="px-2 py-2">Perfil</th>
              <th scope="col" class="px-2 py-2">Área</th>
              <th scope="col" class="pl-2 pr-5 py-2">Acesso</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="u in dados.usuarios" :key="u.id" class="border-b border-line last:border-0" :class="u.ativo ? '' : 'text-ink-muted'">
              <th scope="row" class="pl-5 pr-2 py-2.5 text-left font-normal">
                <p class="font-semibold" :class="u.ativo ? 'text-ink' : 'text-ink-muted'">{{ u.nome }}</p>
                <p class="text-xs text-ink-muted">{{ u.username }}<template v-if="u.setor">, {{ u.setor }}</template></p>
              </th>
              <td class="px-2 py-2.5">
                <select
                  :value="u.perfil"
                  @change="alterar(u, { perfil: ($event.target as HTMLSelectElement).value })"
                  :aria-label="`Perfil de ${u.nome}`"
                  class="rounded-md border border-campo bg-surface px-2 py-1 text-sm text-ink"
                >
                  <option v-for="p in dados.perfis" :key="p.perfil" :value="p.perfil">{{ p.rotulo }}</option>
                </select>
              </td>
              <td class="px-2 py-2.5">
                <input
                  v-if="u.perfil === 'AREA_SOLICITANTE'"
                  :value="u.area ?? ''"
                  @change="alterar(u, { area: ($event.target as HTMLInputElement).value })"
                  :aria-label="`Área de ${u.nome}`"
                  class="w-32 rounded-md border border-campo bg-surface px-2 py-1 text-sm text-ink"
                />
                <span v-else class="text-ink-muted">Todas</span>
              </td>
              <td class="pl-2 pr-5 py-2.5">
                <label class="inline-flex items-center gap-2">
                  <input type="checkbox" :checked="u.ativo" @change="alterar(u, { ativo: ($event.target as HTMLInputElement).checked })" class="h-4 w-4 accent-[var(--color-acao)]" />
                  <span class="text-sm">{{ u.ativo ? 'Ativo' : 'Sem acesso' }}</span>
                </label>
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <section class="rounded-lg bg-surface ring-1 ring-line overflow-hidden" aria-labelledby="titulo-perfis">
        <h2 id="titulo-perfis" class="px-5 pt-4 pb-3 text-base font-extrabold text-ink">O que cada perfil pode fazer</h2>
        <table class="w-full text-sm">
          <thead class="text-left text-xs font-bold text-ink-muted border-y border-line bg-surface-sunken">
            <tr>
              <th scope="col" class="pl-5 pr-2 py-2">Perfil</th>
              <th v-for="a in ACOES" :key="a.permissao" scope="col" class="px-2 py-2 text-center">{{ a.rotulo }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in dados.perfis" :key="p.perfil" class="border-b border-line last:border-0">
              <th scope="row" class="pl-5 pr-2 py-2.5 text-left">
                <p class="font-semibold text-ink">{{ p.rotulo }}</p>
                <p class="text-xs font-normal text-ink-muted max-w-[18rem]">{{ p.descricao }}</p>
              </th>
              <td v-for="a in ACOES" :key="a.permissao" class="px-2 py-2.5 text-center">
                <CheckIcon v-if="p.permissoes.includes(a.permissao)" class="mx-auto h-5 w-5 text-ok-ink" aria-label="Pode" />
                <span v-else class="text-ink-muted" aria-label="Não pode">–</span>
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { useToast } from 'vue-toastification';
import { CheckIcon, UserPlusIcon } from '@heroicons/vue/20/solid';
import api from '../services/api';

interface Usuario {
  id: number;
  username: string;
  nome: string;
  setor: string | null;
  perfil: string;
  area: string | null;
  ativo: boolean;
}

interface Perfil {
  perfil: string;
  rotulo: string;
  descricao: string;
  permissoes: string[];
}

const ACOES = [
  { permissao: 'fila.ver', rotulo: 'Ver a fila' },
  { permissao: 'fila.registrar', rotulo: 'Registrar resultado' },
  { permissao: 'painel.ver', rotulo: 'Ver o painel' },
  { permissao: 'regras.editar', rotulo: 'Editar regras' },
  { permissao: 'vagas.editar', rotulo: 'Informar vagas' },
  { permissao: 'prioridade.editar', rotulo: 'Lista de prioridade' },
  { permissao: 'usuarios.gerenciar', rotulo: 'Usuários' },
];

const toast = useToast();
const dados = ref<{ usuarios: Usuario[]; perfis: Perfil[] } | null>(null);
const erro = ref('');
const salvando = ref(false);
const novo = reactive({ aberto: false, username: '', perfil: 'MARCADOR', area: '' });

async function carregar() {
  erro.value = '';
  try {
    dados.value = (await api.get('/api/usuarios')).data;
  } catch (e: any) {
    erro.value = e?.response?.data?.detail ?? 'Verifique a conexão com o servidor e tente de novo.';
  }
}

function fecharNovo() {
  Object.assign(novo, { aberto: false, username: '', perfil: 'MARCADOR', area: '' });
}

async function cadastrar() {
  salvando.value = true;
  try {
    const { data } = await api.post<Usuario>('/api/usuarios', {
      username: novo.username, perfil: novo.perfil, area: novo.area || null,
    });
    toast.success(`${data.nome} cadastrado.`);
    fecharNovo();
    await carregar();
  } catch (e: any) {
    toast.error(e?.response?.data?.detail ?? 'Não foi possível cadastrar.');
  } finally {
    salvando.value = false;
  }
}

async function alterar(u: Usuario, mudanca: Partial<Pick<Usuario, 'perfil' | 'area' | 'ativo'>>) {
  try {
    await api.put(`/api/usuarios/${u.id}`, mudanca);
    toast.success(`${u.nome} atualizado.`);
  } catch (e: any) {
    toast.error(e?.response?.data?.detail ?? 'Não foi possível salvar.');
  }
  await carregar();
}

onMounted(carregar);
</script>
