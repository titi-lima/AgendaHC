<template>
  <div class="px-6 py-5 max-w-[1280px] space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <fieldset class="flex flex-wrap items-end gap-2">
        <legend class="mb-1 text-xs font-bold text-ink-muted">Período (data da solicitação)</legend>
        <label class="text-xs text-ink-muted">
          <span class="sr-only">De</span>
          <input v-model="de" @change="carregar" type="date" :max="ate || undefined" aria-label="Solicitações a partir de" class="rounded-md border border-campo bg-surface px-2 py-1.5 text-sm text-ink" />
        </label>
        <span class="pb-2 text-xs text-ink-muted">até</span>
        <label class="text-xs text-ink-muted">
          <span class="sr-only">Até</span>
          <input v-model="ate" @change="carregar" type="date" :min="de || undefined" aria-label="Solicitações até" class="rounded-md border border-campo bg-surface px-2 py-1.5 text-sm text-ink" />
        </label>
        <button
          v-for="p in PERIODOS"
          :key="p.rotulo"
          type="button"
          @click="aplicarPeriodo(p.dias)"
          :class="periodoAtivo === p.dias ? 'bg-acao-suave text-acao ring-1 ring-acao/40' : 'text-ink-muted hover:text-ink hover:bg-surface'"
          class="rounded-md px-2.5 py-1.5 text-xs font-semibold"
        >
          {{ p.rotulo }}
        </button>
      </fieldset>
      <p v-if="dados" class="text-xs text-ink-muted">{{ dados.fonte }}</p>
      <button
        type="button"
        @click="exportarCsv"
        class="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-acao hover:bg-acao-suave"
      >
        <ArrowDownTrayIcon class="h-4 w-4" aria-hidden="true" />
        Exportar resumo (CSV)
      </button>
    </div>

    <div v-if="erro && !dados" class="rounded-md border border-separar-bg bg-surface p-4 text-sm" role="alert">
      <p class="font-bold text-separar-ink">Não foi possível carregar o painel.</p>
      <p class="mt-1 text-ink-muted">{{ erro }}</p>
      <button type="button" @click="carregar()" class="mt-3 rounded-md bg-acao px-3 py-1.5 text-sm font-bold text-white hover:bg-acao-hover">Tentar de novo</button>
    </div>

    <div v-else-if="carregando && !dados" class="space-y-3">
      <div v-for="n in 5" :key="n" class="h-12 rounded bg-line/70 animate-pulse"></div>
    </div>

    <template v-else-if="dados">
      <section class="rounded-lg bg-surface ring-1 ring-line p-5" aria-labelledby="titulo-visao-geral">
        <h2 id="titulo-visao-geral" class="text-base font-extrabold text-ink mb-3">Visão geral</h2>
        <dl class="flex flex-wrap gap-x-10 gap-y-3">
          <div>
            <dt class="text-xs font-bold text-ink-muted">Exames pendentes</dt>
            <dd class="tabular text-3xl font-extrabold text-ink">{{ dados.totais.pendentes }}</dd>
          </div>
          <div>
            <dt class="text-xs font-bold text-ink-muted">Acima do limite de espera da unidade</dt>
            <dd class="tabular text-3xl font-extrabold text-espera-ink">
              {{ dados.totais.acima_limite }}
              <span class="text-base font-bold text-ink-muted">({{ pct(dados.totais.acima_limite, dados.totais.pendentes) }})</span>
            </dd>
          </div>
          <div>
            <dt class="text-xs font-bold text-ink-muted">Agendados</dt>
            <dd class="tabular text-3xl font-extrabold text-ok-ink">{{ dados.totais.agendados }}</dd>
            <dd class="tabular text-xs text-ink-muted">{{ dados.totais.cancelados }} {{ dados.totais.cancelados === 1 ? 'cancelado' : 'cancelados' }}</dd>
          </div>
          <div>
            <dt class="text-xs font-bold text-ink-muted">Do pedido até a data marcada</dt>
            <dd v-if="dados.totais.dias_ate_data_marcada !== null" class="tabular text-3xl font-extrabold text-ink">
              {{ dados.totais.dias_ate_data_marcada }} <span class="text-base font-bold text-ink-muted">dias</span>
            </dd>
            <dd v-else class="pt-2 text-sm text-ink-muted">nenhum agendamento ainda</dd>
            <dd v-if="dados.totais.agendados_com_data" class="tabular text-xs text-ink-muted">mediana de {{ dados.totais.agendados_com_data }} {{ dados.totais.agendados_com_data === 1 ? 'agendamento' : 'agendamentos' }}</dd>
          </div>
        </dl>

        <div class="mt-5">
          <p class="text-xs font-bold text-ink-muted mb-1.5">Tempo de espera dos pendentes</p>
          <BarraFaixas :faixas="dados.totais.faixas" alto />
          <ul class="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-muted">
            <li v-for="(f, i) in FAIXAS" :key="f.rotulo" class="flex items-center gap-1.5">
              <span class="h-2.5 w-2.5 rounded-sm" :style="{ background: f.cor }"></span>
              {{ f.rotulo }} <strong class="tabular text-ink">{{ dados.totais.faixas[i] }}</strong>
            </li>
          </ul>
        </div>
      </section>

      <div class="grid gap-6 lg:grid-cols-2">
        <section class="rounded-lg bg-surface ring-1 ring-line p-5" aria-labelledby="titulo-prioridade">
          <h2 id="titulo-prioridade" class="text-base font-extrabold text-ink">Espera da lista de prioridade</h2>
          <p class="mt-0.5 text-xs text-ink-muted">Espera mediana dos exames pendentes, em dias.</p>
          <dl class="mt-4 grid grid-cols-2 divide-x divide-line">
            <div class="pr-5">
              <dt class="text-xs font-bold text-lista-ink">Na lista de prioridade</dt>
              <dd class="mt-1 flex items-baseline gap-1.5">
                <span class="tabular text-3xl font-extrabold text-lista-ink">{{ dados.prioridade.lista.espera_mediana }}</span>
                <span class="text-sm text-ink-muted">dias</span>
              </dd>
              <dd class="tabular text-xs text-ink-muted">{{ dados.prioridade.lista.pacientes }} pacientes ({{ dados.prioridade.lista.exames }} exames)</dd>
            </div>
            <div class="pl-5">
              <dt class="text-xs font-bold text-ink-muted">Demais pacientes</dt>
              <dd class="mt-1 flex items-baseline gap-1.5">
                <span class="tabular text-3xl font-extrabold text-ink">{{ dados.prioridade.demais.espera_mediana }}</span>
                <span class="text-sm text-ink-muted">dias</span>
              </dd>
              <dd class="tabular text-xs text-ink-muted">{{ dados.prioridade.demais.pacientes }} pacientes ({{ dados.prioridade.demais.exames }} exames)</dd>
            </div>
          </dl>
        </section>

        <section class="rounded-lg bg-surface ring-1 ring-line p-5" aria-labelledby="titulo-contato">
          <h2 id="titulo-contato" class="text-base font-extrabold text-ink">Contato com pacientes</h2>
          <p class="mt-0.5 text-xs text-ink-muted">Exames em tentativa de contato agora. O paciente tem 24 horas para confirmar a data.</p>
          <dl class="mt-4 grid grid-cols-3 gap-4">
            <div>
              <dt class="text-xs font-bold text-ink-muted">Aguardando resposta</dt>
              <dd class="tabular text-3xl font-extrabold text-ink">{{ dados.contato.em_contato }}</dd>
            </div>
            <div>
              <dt class="text-xs font-bold text-ink-muted">Sem resposta há mais de 24h</dt>
              <dd class="tabular text-3xl font-extrabold" :class="dados.contato.prazo_vencido ? 'text-separar-ink' : 'text-ink'">{{ dados.contato.prazo_vencido }}</dd>
            </div>
            <div>
              <dt class="text-xs font-bold text-ink-muted">Sem contato</dt>
              <dd class="tabular text-3xl font-extrabold text-ink">{{ dados.contato.sem_contato }}</dd>
            </div>
          </dl>
          <router-link
            :to="{ path: '/fila', query: { aba: 'em_contato' } }"
            class="mt-3 inline-block text-xs font-semibold text-acao underline underline-offset-2 hover:text-acao-hover"
          >
            Abrir quem está em contato
          </router-link>
        </section>
      </div>

      <section class="rounded-lg bg-surface ring-1 ring-line overflow-hidden">
        <h2 class="px-5 pt-4 pb-3 text-base font-extrabold text-ink">Demanda por unidade</h2>
        <table class="w-full text-sm">
          <thead class="text-left text-xs font-bold text-ink-muted border-y border-line bg-surface-sunken whitespace-nowrap">
            <tr>
              <th scope="col" class="pl-5 pr-2 py-2">Unidade</th>
              <th scope="col" class="px-2 py-2 text-right">Pendentes</th>
              <th scope="col" class="px-2 py-2 text-right">Agendados</th>
              <th scope="col" class="px-2 py-2 text-right">Espera mediana</th>
              <th scope="col" class="px-2 py-2 text-right">Máxima</th>
              <th scope="col" class="px-2 py-2 text-right">Acima do limite</th>
              <th scope="col" class="px-3 py-2 w-[22%]">Distribuição da espera</th>
              <th scope="col" class="pl-2 pr-5 py-2">Exames com mais pedidos</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="u in dados.unidades" :key="u.unidade" class="border-b border-line last:border-0 align-top">
              <th scope="row" class="pl-5 pr-2 py-3 text-left font-bold">
                <router-link
                  :to="{ path: '/fila', query: { unidade: u.unidade } }"
                  class="text-ink underline decoration-line-strong underline-offset-4 hover:text-acao hover:decoration-acao"
                >
                  {{ nomeUnidade(u.unidade) }}
                </router-link>
              </th>
              <td class="tabular px-2 py-3 text-right font-bold text-ink">{{ u.pendentes }}</td>
              <td class="tabular px-2 py-3 text-right" :class="u.agendados ? 'text-ok-ink font-bold' : 'text-ink-muted'">{{ u.agendados }}</td>
              <td class="tabular px-2 py-3 text-right text-ink">{{ u.espera_mediana }} d</td>
              <td class="tabular px-2 py-3 text-right text-ink">{{ u.espera_maxima }} d</td>
              <td class="tabular px-2 py-3 text-right" :class="u.acima_limite ? 'font-bold text-espera-ink' : 'text-ink-muted'">
                {{ u.acima_limite }} <span class="text-xs font-normal text-ink-muted">&gt; {{ u.limite }} d</span>
              </td>
              <td class="px-3 py-3.5"><BarraFaixas :faixas="u.faixas" /></td>
              <td class="pl-2 pr-5 py-3 text-xs text-ink-muted">
                <ul class="space-y-0.5">
                  <li v-for="e in u.principais_exames" :key="e.exame" class="flex items-baseline justify-between gap-3">
                    <span>{{ exameCurto(e.exame) }}</span>
                    <strong class="tabular text-ink">{{ e.pendentes }}</strong>
                  </li>
                </ul>
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <p class="text-xs text-ink-muted max-w-prose text-pretty">
        A espera é contada da data da solicitação até hoje. Agendados e cancelados contam o que foi registrado no AgendaHC: uma marcação feita só no AGHU continua pendente até ser registrada aqui. Clique numa unidade para abrir a fila dela.
      </p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { ArrowDownTrayIcon } from '@heroicons/vue/20/solid';
import api from '../services/api';
import BarraFaixas, { FAIXAS } from '../components/BarraFaixas.vue';
import { baixarCsv, dataCompleta, exameCurto, hojeIso, nomeUnidade } from '../lib/agenda';

interface ResumoGrupo {
  pacientes: number;
  exames: number;
  espera_mediana: number;
}

interface Painel {
  fonte: string;
  totais: {
    pendentes: number; tratados: number; agendados: number; cancelados: number; acima_limite: number; faixas: number[];
    dias_ate_data_marcada: number | null; agendados_com_data: number;
  };
  periodo: { de: string | null; ate: string | null };
  status: Record<string, number>;
  prioridade: { lista: ResumoGrupo; demais: ResumoGrupo };
  contato: { em_contato: number; prazo_vencido: number; sem_contato: number };
  unidades: {
    unidade: string; pendentes: number; tratados: number; agendados: number; cancelados: number; espera_mediana: number; espera_maxima: number;
    acima_limite: number; limite: number; faixas: number[]; principais_exames: { exame: string; pendentes: number }[];
  }[];
}

const PERIODOS = [
  { rotulo: 'Últimos 30 dias', dias: 30 },
  { rotulo: 'Últimos 60 dias', dias: 60 },
  { rotulo: 'Todo o extrato', dias: 0 },
];

const dados = ref<Painel | null>(null);
const de = ref('');
const ate = ref('');

const periodoAtivo = computed(() => {
  if (!de.value && !ate.value) return 0;
  return PERIODOS.find((p) => p.dias && ate.value === hojeIso() && de.value === diasAtras(p.dias))?.dias ?? null;
});

function diasAtras(dias: number) {
  const d = new Date();
  d.setDate(d.getDate() - dias);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function aplicarPeriodo(dias: number) {
  de.value = dias ? diasAtras(dias) : '';
  ate.value = dias ? hojeIso() : '';
  carregar();
}
const carregando = ref(false);
const erro = ref('');

function pct(parte: number, total: number) {
  return total ? `${Math.round((parte / total) * 100)}%` : '0%';
}

function exportarCsv() {
  if (!dados.value) return;
  const periodo = de.value || ate.value
    ? `Solicitações de ${de.value ? dataCompleta(de.value) : 'início do extrato'} até ${ate.value ? dataCompleta(ate.value) : 'hoje'}`
    : 'Todo o extrato';
  const linhas: (string | number)[][] = [[periodo], [
    'Unidade', 'Pendentes', 'Agendados', 'Cancelados', 'Espera mediana (dias)', 'Espera máxima (dias)', 'Limite (dias)', 'Acima do limite',
    ...FAIXAS.map((f) => `Espera ${f.rotulo}`), 'Exames com mais pedidos',
  ]];
  for (const u of dados.value.unidades) {
    linhas.push([
      nomeUnidade(u.unidade), u.pendentes, u.agendados, u.cancelados, u.espera_mediana, u.espera_maxima, u.limite, u.acima_limite, ...u.faixas,
      u.principais_exames.map((e) => `${exameCurto(e.exame)} (${e.pendentes})`).join(', '),
    ]);
  }
  const t = dados.value.totais;
  linhas.push(['Total', t.pendentes, t.agendados, t.cancelados, '', '', '', t.acima_limite, ...t.faixas, '']);
  baixarCsv(`painel-agendahc-${de.value || 'inicio'}-${ate.value || hojeIso()}.csv`, linhas);
}

async function carregar() {
  carregando.value = true;
  erro.value = '';
  try {
    dados.value = (await api.get<Painel>('/api/painel', { params: { de: de.value || undefined, ate: ate.value || undefined } })).data;
  } catch (e: any) {
    erro.value = e?.response?.data?.detail ?? 'Verifique a conexão com o servidor e tente de novo.';
  } finally {
    carregando.value = false;
  }
}

onMounted(carregar);
</script>
