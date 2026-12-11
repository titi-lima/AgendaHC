const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const BASE = process.env.BASE || 'http://127.0.0.1:5173';
const ENSAIO = process.env.MODO === 'ensaio';
const SAIDA = process.env.SAIDA || path.join(__dirname, 'bruto.mkv');
const QUADROS = process.env.QUADROS || path.join(__dirname, 'ensaio');
const DISPLAY = process.env.DISPLAY || ':99';
const R = ENSAIO ? 0.08 : Number(process.env.RITMO || 0.65);
const DATA_CONTATO = process.env.DATA_CONTATO || '2026-12-15';
const DATA_AGENDADO = process.env.DATA_AGENDADO || '2026-12-16';
const VALIDADE_LISTA = process.env.VALIDADE_LISTA || '2027-03-31';

const ESTILO = `
html,body{overflow:clip!important}
#demo-cursor{position:fixed;left:0;top:0;width:26px;height:26px;z-index:2147483647;pointer-events:none;transform:translate(-3px,-2px);will-change:left,top}
#demo-cursor svg{width:26px;height:26px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.45))}
.demo-clique{position:fixed;z-index:2147483646;pointer-events:none;width:38px;height:38px;margin:-19px 0 0 -19px;border-radius:50%;border:3px solid #1e56a0;opacity:.9;animation:demo-onda .55s ease-out forwards}
@keyframes demo-onda{from{transform:scale(.3);opacity:.95}to{transform:scale(1.35);opacity:0}}
#demo-legenda{position:fixed;left:50%;bottom:22px;transform:translateX(-50%) translateY(8px);z-index:2147483645;pointer-events:none;display:flex;align-items:baseline;gap:14px;background:rgba(18,34,46,.94);color:#fff;font-family:'IBM Plex Sans',sans-serif;font-weight:600;font-size:19px;line-height:1.2;padding:11px 22px 12px;border-radius:8px;box-shadow:0 6px 20px -6px rgba(0,0,0,.45);opacity:0;transition:opacity .35s ease,transform .35s ease;white-space:nowrap}
#demo-legenda.visivel{opacity:1;transform:translateX(-50%) translateY(0)}
#demo-legenda b{font-family:'IBM Plex Mono',monospace;font-weight:600;color:#b5cbe0;font-size:17px}
`;

const SETA = '<svg viewBox="0 0 24 24"><path d="M3 2 L3 19.5 L7.6 15.4 L10.6 22 L13.6 20.7 L10.7 14.2 L17 14.2 Z" fill="#14181c" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';

function sobreposicao({ estilo, seta }) {
  const montar = () => {
    if (document.getElementById('demo-cursor')) return;
    const st = document.createElement('style');
    st.textContent = estilo;
    document.head.appendChild(st);
    const c = document.createElement('div');
    c.id = 'demo-cursor';
    c.innerHTML = seta;
    document.body.appendChild(c);
    const l = document.createElement('div');
    l.id = 'demo-legenda';
    document.body.appendChild(l);
    const pos = JSON.parse(sessionStorage.getItem('demo-pos') || '[720,420]');
    c.style.left = pos[0] + 'px';
    c.style.top = pos[1] + 'px';
    const leg = sessionStorage.getItem('demo-legenda');
    if (leg) {
      l.innerHTML = leg;
      l.classList.add('visivel');
    }
  };
  document.addEventListener('mousemove', (e) => {
    const c = document.getElementById('demo-cursor');
    if (c) {
      c.style.left = e.clientX + 'px';
      c.style.top = e.clientY + 'px';
    }
    sessionStorage.setItem('demo-pos', JSON.stringify([e.clientX, e.clientY]));
  }, true);
  document.addEventListener('scroll', (e) => {
    const raiz = document.scrollingElement;
    const el = e.target === document ? raiz : e.target;
    if (!el || el === raiz) {
      if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
      return;
    }
    const cs = getComputedStyle(el);
    if (!/(auto|scroll)/.test(cs.overflowY) && el.scrollTop) el.scrollTop = 0;
    if (!/(auto|scroll)/.test(cs.overflowX) && el.scrollLeft) el.scrollLeft = 0;
  }, true);
  document.addEventListener('mousedown', (e) => {
    const o = document.createElement('div');
    o.className = 'demo-clique';
    o.style.left = e.clientX + 'px';
    o.style.top = e.clientY + 'px';
    document.body.appendChild(o);
    setTimeout(() => o.remove(), 700);
  }, true);
  window.__demoLegenda = (html) => {
    const l = document.getElementById('demo-legenda');
    if (!l) return;
    if (!html) {
      sessionStorage.removeItem('demo-legenda');
      l.classList.remove('visivel');
      return;
    }
    sessionStorage.setItem('demo-legenda', html);
    l.classList.remove('visivel');
    setTimeout(() => {
      l.innerHTML = html;
      l.classList.add('visivel');
    }, l.innerHTML ? 260 : 0);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
  else montar();
}

let page;
let ffmpeg = null;
let inicio = 0;
const capitulos = [];
let marco = 0;
let mx = 720;
let my = 420;

const pausa = (ms) => page.waitForTimeout(Math.max(1, ms * R));
const relogio = () => (inicio ? (Date.now() - inicio) / 1000 : 0);

async function foto(nome) {
  if (!ENSAIO) return;
  marco += 1;
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(QUADROS, `${String(marco).padStart(2, '0')}-${nome}.png`) });
}

async function fecharAvisos() {
  await page.evaluate(() => document.querySelectorAll('.Vue-Toastification__close-button').forEach((b) => b.click()));
  await page.waitForTimeout(350);
}

async function legenda(numero, texto) {
  await fecharAvisos();
  capitulos.push({ t: Number(relogio().toFixed(1)), numero, texto });
  const html = numero ? `<b>${String(numero).padStart(2, '0')}</b><span>${texto}</span>` : '';
  await page.evaluate((h) => window.__demoLegenda && window.__demoLegenda(h), html);
  await pausa(400);
}

async function mover(x, y, ms = 650) {
  if (ENSAIO) {
    await page.mouse.move(x, y);
    mx = x;
    my = y;
    return;
  }
  ms *= 0.75;
  const passos = Math.max(10, Math.round(ms / 16));
  const x0 = mx;
  const y0 = my;
  for (let i = 1; i <= passos; i += 1) {
    const t = i / passos;
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    await page.mouse.move(x0 + (x - x0) * e, y0 + (y - y0) * e);
    await page.waitForTimeout(ms / passos);
  }
  mx = x;
  my = y;
}

async function ir(alvo, { dx = 0.5, dy = 0.5, ms = 700, px = null, rolar = true } = {}) {
  if (rolar) await alvo.scrollIntoViewIfNeeded();
  const b = await alvo.boundingBox();
  const x = px !== null ? b.x + px : b.x + b.width * dx;
  const y = b.y + b.height * dy;
  await mover(x, y, ms);
  return b;
}

async function clicar(alvo, opcoes = {}) {
  await ir(alvo, opcoes);
  await pausa(220);
  await page.mouse.down();
  await page.waitForTimeout(60);
  await page.mouse.up();
  await pausa(opcoes.depois ?? 700);
}

async function estavel() {
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(250);
}

async function definirVagas(valor, esperado) {
  const campo = page.getByLabel('Vagas abertas');
  await estavel();
  await clicar(campo, { depois: 200 });
  await page.keyboard.press('Control+A');
  if (valor) await page.keyboard.type(valor, { delay: ENSAIO ? 5 : 120 });
  else await page.keyboard.press('Backspace');
  await page.keyboard.press('Enter');
  if (esperado) {
    const ok = await page.getByText(esperado).first().waitFor({ timeout: 5000 }).then(() => true).catch(() => false);
    if (!ok) {
      await campo.fill(valor);
      await campo.press('Enter');
      await page.getByText(esperado).first().waitFor();
    }
  }
  await estavel();
}

async function digitar(alvo, texto, atraso = 95) {
  await clicar(alvo, { depois: 250 });
  await page.keyboard.type(texto, { delay: ENSAIO ? 5 : atraso });
  await pausa(500);
}

async function preencher(alvo, valor) {
  await clicar(alvo, { depois: 200 });
  await alvo.fill(valor);
  await pausa(500);
}

async function escolher(alvo, valor) {
  await ir(alvo);
  await pausa(300);
  await alvo.selectOption(valor);
  await pausa(900);
}

async function rolar(seletor, destino, ms = 1100) {
  await page.evaluate(
    ([sel, alvo, dur]) =>
      new Promise((ok) => {
        const el = document.querySelector(sel);
        if (!el) return ok();
        const de = el.scrollTop;
        let para = alvo;
        if (typeof alvo === 'string') {
          const t = document.querySelector(alvo);
          para = t ? de + t.getBoundingClientRect().top - el.getBoundingClientRect().top - 16 : de;
        } else if (alvo === -1) {
          para = el.scrollHeight;
        }
        para = Math.max(0, Math.min(para, el.scrollHeight - el.clientHeight));
        const t0 = performance.now();
        const passo = (agora) => {
          const t = Math.min(1, (agora - t0) / dur);
          const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          el.scrollTop = de + (para - de) * e;
          if (t < 1) requestAnimationFrame(passo);
          else ok();
        };
        requestAnimationFrame(passo);
      }),
    [seletor, destino, ENSAIO ? 30 : ms]
  );
  await pausa(400);
}

async function rolarAte(seletor, alvo, margem = 16, ms = 1100) {
  const loc = typeof alvo === 'string' ? page.locator(alvo).first() : alvo;
  const para = await loc.evaluate(
    (t, [sel, m]) => {
      const el = document.querySelector(sel);
      return el.scrollTop + t.getBoundingClientRect().top - el.getBoundingClientRect().top - m;
    },
    [seletor, margem]
  );
  await rolar(seletor, para, ms);
}

function iniciarGravacao() {
  if (ENSAIO) {
    inicio = Date.now();
    return;
  }
  ffmpeg = spawn('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-f', 'x11grab', '-draw_mouse', '0', '-video_size', '1920x1080', '-framerate', '30', '-i', `${DISPLAY}.0+0,0`,
    '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '12', '-pix_fmt', 'yuv420p', SAIDA,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });
  inicio = Date.now();
}

function pararGravacao() {
  return new Promise((ok) => {
    if (!ffmpeg) return ok();
    ffmpeg.on('close', ok);
    ffmpeg.stdin.write('q');
    ffmpeg.stdin.end();
  });
}

const detalhe = () => page.locator('#detalhe-paciente');
const linhas = () => page.locator('tbody tr[data-chave]');
const area = '#conteudo-aba';

async function entrar(usuario) {
  await page.waitForSelector('text=Usuário de rede');
  await digitar(page.locator('input[type=text]').first(), usuario, 120);
  await digitar(page.locator('input[type=password]').first(), usuario, 90);
  await clicar(page.locator('button[type=submit]'), { depois: 300 });
  await page.waitForURL('**/fila');
  await page.waitForSelector('tbody tr[data-chave]');
}

async function registrar(rotulo, data, hora) {
  await clicar(detalhe().locator('button[aria-label^="Registrar resultado"]').first(), { depois: 900 });
  const opcao = detalhe().locator('form label').filter({ hasText: rotulo }).first();
  await clicar(opcao, { depois: 800 });
  if (!(await opcao.locator('input').isChecked().catch(() => true))) await clicar(opcao, { depois: 800 });
  await preencher(detalhe().locator('input[type=date]').first(), data);
  if (hora) await preencher(detalhe().locator('input[type=time]').first(), hora);
}

async function rolarDetalheAte(texto) {
  await page.evaluate((txt) => {
    const d = document.querySelector('#detalhe-paciente');
    const h = [...d.querySelectorAll('form h3, form p, form span, form button, form div')].find((e) => e.textContent.trim().startsWith(txt));
    if (h) d.dataset.alvo = String(d.scrollTop + h.getBoundingClientRect().top - d.getBoundingClientRect().top - 90);
  }, texto);
  const alvo = await page.evaluate(() => Number(document.querySelector('#detalhe-paciente').dataset.alvo || 0));
  await rolar('#detalhe-paciente', alvo, 900);
}

(async () => {
  fs.mkdirSync(QUADROS, { recursive: true });
  const opcoes = { locale: 'pt-BR', timezoneId: 'America/Recife', acceptDownloads: true };
  let contexto;
  if (ENSAIO) {
    const nav = await chromium.launch({ headless: true, args: ['--lang=pt-BR'], env: { ...process.env, LANG: 'pt_BR.UTF-8' } });
    contexto = await nav.newContext({ ...opcoes, viewport: { width: 1440, height: 810 }, deviceScaleFactor: 1.3333333 });
  } else {
    const perfil = fs.mkdtempSync(path.join(require('os').tmpdir(), 'agendahc-demo-'));
    fs.mkdirSync(path.join(perfil, 'Default'), { recursive: true });
    fs.writeFileSync(
      path.join(perfil, 'Default', 'Preferences'),
      JSON.stringify({ credentials_enable_service: false, profile: { password_manager_enabled: false, password_manager_leak_detection: false } })
    );
    contexto = await chromium.launchPersistentContext(perfil, {
      ...opcoes,
      headless: false,
      viewport: null,
      args: [`--app=${BASE}/login`, '--lang=pt-BR', '--window-position=0,0', '--window-size=1440,810', '--force-device-scale-factor=1.3333333', '--hide-scrollbars', '--no-first-run', '--password-store=basic', '--disable-features=PasswordLeakDetection,PasswordManagerOnboarding,AutofillServerCommunication', '--disable-save-password-bubble'],
      ignoreDefaultArgs: ['--enable-automation'],
      env: { ...process.env, DISPLAY, LANG: 'pt_BR.UTF-8' },
    });
  }
  const navegador = contexto;
  await contexto.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
  await contexto.addInitScript(sobreposicao, { estilo: ESTILO, seta: SETA });
  page = ENSAIO ? await contexto.newPage() : contexto.pages()[0] || (await contexto.newPage());
  page.setDefaultTimeout(20000);

  await page.goto(`${BASE}/login`);
  await page.waitForSelector('text=Usuário de rede');
  await page.mouse.move(mx, my);
  await page.waitForTimeout(1500);

  iniciarGravacao();
  await pausa(1200);

  await legenda(1, 'Entrada com o usuário de rede');
  await pausa(1200);
  await entrar('gestor');
  const colados = await linhas().evaluateAll((els) => els.slice(30, 33).map((e) => e.dataset.chave));
  await pausa(800);
  await foto('fila');

  await legenda(2, 'Uma linha por paciente');
  await ir(page.getByText('pacientes (', { exact: false }).first(), { ms: 900 });
  await pausa(1800);
  await ir(page.getByText('Espera > 60 dias').first(), { ms: 700 });
  await pausa(1600);
  await ir(linhas().nth(0).locator('td').nth(1), { dx: 0.3, ms: 800 });
  await pausa(1200);
  await ir(linhas().nth(0).getByText('Lista da Nefrologia'), { ms: 700 });
  await pausa(2200);
  await ir(page.getByText('Pedido repetido').first(), { ms: 900 });
  await pausa(3200);
  await foto('repetido');

  await legenda(3, 'Busca pelo número da solicitação');
  const busca = page.getByPlaceholder('Nome, prontuário ou nº da solicitação');
  await digitar(busca, '9001008', 160);
  await pausa(1500);
  await ir(linhas().first().locator('td').nth(2), { dx: 0.3, ms: 800 });
  await pausa(2200);
  await foto('busca');
  await clicar(busca, { depois: 200 });
  await page.keyboard.press('Control+A');
  await pausa(200);
  await page.keyboard.press('Backspace');
  await estavel();
  await pausa(900);

  await legenda(4, 'Fila por exame e vagas abertas');
  await clicar(page.locator('nav[aria-label="Unidades"]').getByRole('button', { name: /Ultrassonografia/ }), { depois: 600 });
  await estavel();
  await page.getByText('Regra de Ultrassonografia').first().waitFor();
  await escolher(page.getByLabel('Exame', { exact: true }), 'USAX');
  await estavel();
  await pausa(800);
  await estavel();
  await definirVagas('5', '5 vagas abertas acima desta linha');
  await pausa(600);
  await rolarAte(area, page.getByText('5 vagas abertas acima desta linha'), 380, 1300);
  await ir(page.getByText('5 vagas abertas acima desta linha'), { ms: 900 });
  await pausa(3200);
  await foto('vagas5');
  await rolar(area, 0, 900);
  await definirVagas('0', 'Agenda sem vagas abertas');
  await ir(page.getByText('Agenda sem vagas abertas').first(), { dx: 0.2, ms: 900 });
  await pausa(3400);
  await foto('vagas0');
  await definirVagas('', null);
  await pausa(600);

  await legenda(5, 'Contato com o paciente e mensagem pronta');
  await clicar(linhas().nth(0).locator('td').nth(1), { dx: 0.3, depois: 1200 });
  await page.waitForSelector('text=Exames do paciente');
  await ir(detalhe().getByText('Mensagem para o paciente').first(), { ms: 800 });
  await pausa(1800);
  await registrar('Em contato', DATA_CONTATO, '08:00');
  await page.waitForSelector('#detalhe-paciente form >> text=Copiar para o WhatsApp');
  const copiar = detalhe().locator('form').getByRole('button', { name: 'Copiar para o WhatsApp' });
  await rolarDetalheAte('Mensagem');
  await ir(detalhe().locator('form').getByText('Olá,', { exact: false }).first(), { dx: 0.5, dy: 0.2, ms: 900, rolar: false });
  await pausa(3200);
  await foto('mensagem');
  await clicar(copiar, { depois: 1400 });
  await clicar(detalhe().getByRole('button', { name: 'Registrar', exact: true }), { depois: 1500 });
  await foto('em-contato-registrado');
  await pausa(1200);
  await clicar(page.getByRole('button', { name: 'Desfazer' }).last(), { depois: 1800 });
  await foto('desfeito');

  await legenda(6, 'Prazo de 24 horas para a resposta');
  await clicar(detalhe().getByRole('button', { name: 'Fechar detalhe' }), { depois: 800 });
  await clicar(page.locator('nav[aria-label="Unidades"]').getByRole('button', { name: /Todas as unidades/ }), { depois: 1200 });
  await estavel();
  await clicar(page.getByRole('tab', { name: /Em contato/ }), { depois: 1400 });
  await estavel();
  await ir(page.getByText('Sem resposta há').first(), { dx: 0.3, ms: 900 });
  await pausa(3800);
  await foto('em-contato');

  await legenda(7, 'Agendamento com o preparo na mensagem');
  await clicar(page.getByRole('tab', { name: /A chamar/ }), { depois: 1200 });
  await estavel();
  await page.waitForLoadState('networkidle');
  await clicar(linhas().filter({ hasText: 'MARCIA 9E2FE8' }).first().locator('td').nth(1), { dx: 0.3, depois: 1200 });
  await page.waitForSelector('text=Exames do paciente');
  const nomeAgendado = (await detalhe().locator('#detalhe-titulo').innerText()).trim();
  await registrar('Agendado', DATA_AGENDADO, '07:30');
  await pausa(600);
  await rolarDetalheAte('Mensagem');
  await ir(detalhe().locator('form').getByText('Preparo:', { exact: false }).first(), { dx: 0.3, ms: 900, rolar: false });
  await pausa(3200);
  await foto('agendado-msg');
  await clicar(detalhe().getByRole('button', { name: 'Registrar', exact: true }), { depois: 2600 });
  await foto('agendado');

  await legenda(8, 'Lista de prioridade reordena a fila');
  await clicar(page.locator('nav[aria-label="Unidades"]').getByRole('button', { name: /Medicina Nuclear/ }), { depois: 1400 }).catch(async () => {
    await clicar(page.getByLabel('Unidade', { exact: true }));
  });
  await estavel();
  await page.getByText('Regra de Medicina Nuclear').first().waitFor().catch(() => {});
  const n = await linhas().count();
  let indice = 12;
  for (let i = 12; i < n; i += 1) {
    const txt = (await linhas().nth(i).innerText()).toLowerCase();
    if (txt.includes('renal') && !txt.includes('lista da')) {
      indice = i;
      break;
    }
  }
  await rolarAte(area, `tbody tr[data-chave]:nth-of-type(${indice + 1})`, 260, 1400);
  await clicar(linhas().nth(indice).locator('td').nth(1), { dx: 0.3, depois: 1200 });
  await page.waitForSelector('text=Incluir na lista de prioridade');
  await fecharAvisos();
  await clicar(page.getByRole('button', { name: 'Incluir na lista de prioridade' }), { depois: 900 });
  await escolher(page.locator('#form-prioridade select').first(), { label: 'Nefrologia' });
  await digitar(page.locator("#form-prioridade input[placeholder^='Ex.: paciente em']"), 'Paciente em hemodiálise', 55);
  await preencher(page.locator('#form-prioridade input[type=date]').first(), VALIDADE_LISTA);
  await foto('incluir');
  await clicar(page.getByRole('button', { name: 'Incluir e reordenar' }), { depois: 300 });
  await page.waitForSelector('text=Subiu de');
  await pausa(1200);
  await ir(page.getByText('Subiu de').first(), { dx: 0.3, ms: 800 });
  await pausa(1500);
  await ir(linhas().nth(0).locator('td').first(), { ms: 800, rolar: false });
  await pausa(3000);
  await foto('reordenada');

  await legenda(9, 'Regras ajustadas pela Central');
  await clicar(page.getByRole('link', { name: /Regras de prioridade/ }), { depois: 1500 });
  await page.waitForSelector('text=Ordem dos critérios por unidade');
  await ir(page.locator('#sec-criterios ol li').nth(0), { dx: 0.3, ms: 900 });
  await pausa(1000);
  const municipio = page.locator('#sec-criterios').getByRole('button', { name: /Município distante/ });
  await clicar(municipio, { depois: 1600 });
  await foto('criterio-ligado');
  await clicar(page.locator('#sec-criterios').getByRole('button', { name: 'Desfazer', exact: true }), { depois: 1000 });
  await escolher(page.locator('#sec-criterios select').first(), 'CRDMS');
  await clicar(page.getByRole('button', { name: 'Criar a partir da regra da unidade' }), { depois: 1600 });
  await ir(page.locator('#sec-criterios h3').first(), { ms: 800 });
  await pausa(2200);
  await foto('regra-exame');

  await rolarAte('main', '#sec-lista', 16, 1200);
  await clicar(page.getByRole('button', { name: 'Incluir pacientes' }), { depois: 900 });
  await digitar(page.locator('#form-lote-prioridade textarea'), colados.join('\n'), 45);
  await digitar(page.locator('#form-lote-prioridade input[list=areas-conhecidas]'), 'Nefrologia', 60);
  await page.keyboard.press('Tab');
  await digitar(page.locator("#form-lote-prioridade input[placeholder^='Ex.: paciente em']"), 'Paciente em hemodiálise', 40);
  await preencher(page.locator('#form-lote-prioridade input[type=date]').first(), VALIDADE_LISTA);
  await clicar(page.locator('#form-lote-prioridade').getByRole('button', { name: 'Incluir na lista' }), { depois: 400 });
  await page.waitForSelector('text=pacientes incluídos');
  await pausa(800);
  await rolarAte('main', '#sec-lista', 16, 900);
  await ir(page.getByText('pacientes incluídos').first(), { dx: 0.3, ms: 800 });
  await pausa(2800);
  await foto('lista-colada');
  await rolarAte('main', '#sec-municipios', 16, 1400);
  await ir(page.locator('#sec-municipios tbody tr').nth(1).locator('input'), { ms: 900 });
  await pausa(2600);
  await foto('municipios');
  await rolarAte('main', '#sec-historico', 16, 1400);
  await ir(page.locator('#sec-historico').locator('li, tr').first(), { dx: 0.3, ms: 900 }).catch(() => {});
  await pausa(3000);
  await foto('historico');

  await legenda(10, 'Painel da gestão');
  await clicar(page.getByRole('link', { name: /Painel da gestão/ }), { depois: 1500 });
  await page.waitForSelector('text=Demanda por unidade');
  await ir(page.locator('#titulo-visao-geral').locator('..').locator('dd, .tabular').first(), { ms: 900 }).catch(() => {});
  await pausa(2400);
  await ir(page.getByText('Agendados', { exact: false }).first(), { ms: 800 }).catch(() => {});
  await pausa(2000);
  await foto('painel');
  await clicar(page.getByRole('button', { name: 'Últimos 30 dias' }), { depois: 2400 });
  await foto('painel-30');
  await clicar(page.getByRole('button', { name: 'Últimos 60 dias' }), { depois: 2000 });
  await rolarAte('main', 'h2:has-text("Demanda por unidade")', 16, 1300);
  await pausa(2600);
  await foto('painel-demanda');
  await rolar('main', 0, 1100);
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 8000 }).catch(() => null),
    clicar(page.getByRole('button', { name: /Exportar resumo/ }), { depois: 1800 }),
  ]);
  if (download) await download.cancel().catch(() => {});

  await legenda(11, 'Marcador só lê as regras');
  await clicar(page.locator('header button').filter({ hasText: /Gest/ }).first(), { depois: 700 }).catch(async () => {
    await clicar(page.locator('button[aria-haspopup], header button').last(), { depois: 700 });
  });
  await clicar(page.getByRole('menuitem', { name: 'Sair' }), { depois: 1000 });
  await entrar('marcador');
  await pausa(800);
  await clicar(page.getByRole('link', { name: /Regras de prioridade/ }), { depois: 1500 });
  await page.waitForSelector('text=Ordem dos critérios por unidade');
  await ir(page.locator('#sec-criterios ol li').nth(0).locator('button').first(), { ms: 900 });
  await pausa(1800);
  await ir(page.locator('#sec-criterios input[type=number]').first(), { ms: 800 });
  await pausa(2600);
  await foto('marcador');
  await legenda(0, '');
  await pausa(2000);

  const duracao = relogio();
  await pararGravacao();
  fs.writeFileSync(path.join(__dirname, ENSAIO ? 'capitulos-ensaio.json' : 'capitulos.json'), JSON.stringify({ duracao: Number(duracao.toFixed(1)), agendado: nomeAgendado, capitulos }, null, 2));
  console.log('duração', duracao.toFixed(1), 's');
  await navegador.close();
  process.exit(0);
})().catch(async (e) => {
  console.error(e);
  try {
    if (page) await page.screenshot({ path: path.join(QUADROS, 'erro.png') });
  } catch (_) {}
  await pararGravacao();
  process.exit(1);
});
