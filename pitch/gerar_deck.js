const path = require('path');
const pptxgen = require('pptxgenjs');

const IMG = (n) => path.join(__dirname, 'imagens', n);
const SAIDA = process.argv[2] || path.join(__dirname, 'AgendaHC-pitch.pptx');

const COR = {
  trilho: '12222E',
  fundo: 'EEF1F3',
  branco: 'FFFFFF',
  tinta: '14181C',
  suave: '56616B',
  linha: 'DDE2E6',
  linhaForte: 'B8C0C7',
  acao: '1E56A0',
  acaoSuave: 'E3ECF7',
  listaInk: '0F5959',
  listaBg: 'DCECEC',
  esperaInk: '7A4500',
  esperaBg: 'FBEDD5',
  chegadaInk: '56616B',
  chegadaBg: 'E9EDF0',
  separarInk: 'A33811',
  separarBg: 'FBE4D9',
  faixa30: 'B5CBE0',
  faixa60: '5A82AB',
  faixa90: 'D98A2B',
  faixa90mais: '8A4700',
};

const SANS = 'IBM Plex Sans';
const MONO = 'IBM Plex Mono';

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';
pres.title = 'AgendaHC: apresentação final';
pres.author = 'Equipe 3, IESI, CIn-UFPE';
pres.company = 'CIn-UFPE';
pres.theme = { headFontFace: SANS, bodyFontFace: SANS };

pres.defineSlideMaster({
  title: 'CLARO',
  background: { color: COR.fundo },
  objects: [
    { text: { text: 'AgendaHC', options: { x: 0.6, y: 7.0, w: 3, h: 0.3, fontFace: SANS, fontSize: 10, bold: true, color: COR.suave, margin: 0 } } },
    {
      placeholder: {
        options: { name: 'titulo', type: 'title', x: 0.6, y: 0.42, w: 12.1, h: 0.85, fontFace: SANS, fontSize: 30, bold: true, color: COR.tinta, align: 'left', valign: 'middle', margin: 0 },
        text: '',
      },
    },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.3, fontFace: MONO, fontSize: 10, color: COR.suave, align: 'right' },
});

pres.defineSlideMaster({
  title: 'ESCURO',
  background: { color: COR.trilho },
  objects: [],
});

let secaoAtual = null;
function novo(secao, layout = 'CLARO') {
  if (secao !== secaoAtual) {
    pres.addSection({ title: secao });
    secaoAtual = secao;
  }
  return pres.addSlide({ masterName: layout, sectionTitle: secao });
}

function titulo(s, texto) {
  s.addText(texto, { placeholder: 'titulo' });
}

function painel(s, x, y, w, h, { fill = COR.branco, linha = COR.linha, nome } = {}) {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: linha, width: 0.75 }, objectName: nome });
}

function seta(s, x1, y1, x2, y2, { cor = COR.linhaForte, tracejado = false } = {}) {
  s.addShape(pres.shapes.LINE, {
    x: Math.min(x1, x2),
    y: Math.min(y1, y2),
    w: Math.abs(x2 - x1) || 0.001,
    h: Math.abs(y2 - y1) || 0.001,
    flipH: x2 < x1,
    flipV: y2 < y1,
    line: { color: cor, width: 1.5, endArrowType: 'triangle', dashType: tracejado ? 'dash' : 'solid' },
  });
}

function chip(s, texto, x, y, w, tinta, fundo, tam = 13) {
  s.addText(texto, {
    shape: pres.shapes.ROUNDED_RECTANGLE,
    rectRadius: 0.16,
    x, y, w, h: 0.34,
    fill: { color: fundo },
    line: { color: fundo, width: 0 },
    color: tinta, bold: true, fontSize: tam, align: 'center', valign: 'middle', margin: 0, isTextBox: true,
  });
}

function linhasLaudo(s, itens, x, y, w, { alturaLinha = 0.78, tamTitulo = 16, tamTexto = 14, cabecalho } = {}) {
  let yy = y;
  if (cabecalho) {
    s.addText(cabecalho.toUpperCase(), { x, y: yy, w, h: 0.3, fontSize: 11, bold: true, color: COR.suave, charSpacing: 1.5, margin: 0, isTextBox: true });
    yy += 0.36;
  }
  s.addShape(pres.shapes.LINE, { x, y: yy, w, h: 0, line: { color: COR.linhaForte, width: 0.75 } });
  for (const item of itens) {
    const partes = [];
    if (item.num !== undefined) partes.push({ text: `${item.num}  `, options: { fontFace: MONO, bold: true, color: COR.acao, fontSize: tamTitulo } });
    if (item.titulo) partes.push({ text: item.titulo, options: { bold: true, color: COR.tinta, fontSize: tamTitulo, breakLine: !!item.texto } });
    if (item.texto) partes.push({ text: item.texto, options: { color: COR.suave, fontSize: tamTexto } });
    s.addText(partes, { x, y: yy + 0.06, w, h: alturaLinha - 0.12, valign: 'middle', margin: 0, paraSpaceAfter: 2, isTextBox: true });
    yy += alturaLinha;
    s.addShape(pres.shapes.LINE, { x, y: yy, w, h: 0, line: { color: COR.linha, width: 0.75 } });
  }
  return yy;
}

function citacao(s, texto, autor, x, y, w, h, tam = 34) {
  s.addText(
    [
      { text: `“${texto}”`, options: { fontSize: tam, bold: true, color: COR.tinta, breakLine: true } },
      { text: autor, options: { fontSize: 14, color: COR.suave } },
    ],
    { x, y, w, h, valign: 'top', margin: 0, paraSpaceAfter: 14, isTextBox: true }
  );
}

function imagem(s, arquivo, x, y, w, h, alt) {
  painel(s, x - 0.04, y - 0.04, w + 0.08, h + 0.08, { linha: COR.linhaForte });
  s.addImage({ path: IMG(arquivo), x, y, w, h, altText: alt });
}

{
  const s = novo('Abertura', 'ESCURO');
  s.addText('AgendaHC', { x: 0.9, y: 2.2, w: 11, h: 1.1, fontSize: 60, bold: true, color: COR.branco, margin: 0, isTextBox: true });
  s.addText('Fila priorizada de exames para a Central de Marcação do HC-UFPE', { x: 0.9, y: 3.35, w: 11, h: 0.6, fontSize: 24, color: COR.faixa30, margin: 0, isTextBox: true });
  s.addText([{ text: 'Equipe 3, IESI, CIn-UFPE', options: { breakLine: true } }, { text: 'Dezembro de 2026' }], {
    x: 0.9, y: 5.6, w: 8, h: 0.8, fontSize: 15, color: COR.faixa30, margin: 0, paraSpaceAfter: 4, isTextBox: true,
  });
  s.addNotes(
    '[~20 s] Boa tarde. Somos a equipe 3 e vamos apresentar o AgendaHC, um sistema interno para a Central de Marcação de Exames do HC-UFPE. ' +
      'Nos próximos dez minutos: como a marcação de exames funciona hoje, o processo que validamos com a Central, o que construímos e o que a Central já disse sobre ele.'
  );
}

{
  const s = novo('O problema');
  titulo(s, 'Hoje, cada pedido de exame é digitado duas vezes');
  const passos = [
    ['Médico pede o exame no AGHU', 'O paciente sai com um ticket impresso'],
    ['Paciente preenche o formulário', 'Digita o número da solicitação'],
    ['Respostas caem numa planilha', 'Uma linha por pedido, em ordem de chegada'],
    ['Central redigita o número no AGHU', 'Pedido a pedido'],
    ['Contato por WhatsApp', 'E a linha da planilha é pintada de verde'],
  ];
  const w = 2.2;
  const gap = 0.275;
  const y = 2.1;
  passos.forEach(([t, d], i) => {
    const x = 0.6 + i * (w + gap);
    painel(s, x, y, w, 1.75, { fill: i === 3 ? COR.branco : COR.branco, linha: i === 3 ? COR.separarInk : COR.linha });
    s.addText(
      [
        { text: `${i + 1}`, options: { fontFace: MONO, bold: true, color: COR.acao, fontSize: 16, breakLine: true } },
        { text: t, options: { bold: true, fontSize: 15, color: COR.tinta, breakLine: true } },
        { text: d, options: { fontSize: 13, color: COR.suave } },
      ],
      { x: x + 0.15, y: y + 0.12, w: w - 0.3, h: 1.5, valign: 'top', margin: 0, paraSpaceAfter: 4, isTextBox: true }
    );
    if (i < passos.length - 1) seta(s, x + w + 0.02, y + 0.87, x + w + gap - 0.02, y + 0.87);
  });
  const xErro = 0.6 + 3 * (w + gap);
  seta(s, xErro + w / 2, y + 1.78, xErro + w / 2, 4.55, { cor: COR.separarInk });
  painel(s, xErro - 1.6, 4.6, w + 3.2, 1.05, { fill: COR.separarBg, linha: COR.separarBg });
  s.addText(
    [
      { text: 'Número errado: “Solicitação não encontrada”', options: { bold: true, color: COR.separarInk, fontSize: 15, breakLine: true } },
      { text: 'O pedido trava até alguém achar o número certo pelo prontuário.', options: { color: COR.tinta, fontSize: 14 } },
    ],
    { x: xErro - 1.45, y: 4.68, w: w + 2.9, h: 0.9, valign: 'middle', margin: 0, isTextBox: true }
  );
  s.addText('Vagas abrem a cada dois meses, ou de repente. Exame sem vaga fica bloqueado no formulário.', {
    x: 0.6, y: 6.2, w: 7.2, h: 0.5, fontSize: 14, color: COR.suave, margin: 0, isTextBox: true,
  });
  s.addNotes(
    '[~55 s] Este é o caminho de um pedido de exame hoje, que a própria Central nos mostrou em 25/09. ' +
      'O médico pede o exame no AGHU, o sistema nacional da Ebserh, e o paciente sai com um ticket. ' +
      'Com o ticket, o paciente preenche um formulário e digita o número da solicitação. As respostas caem numa planilha. ' +
      'Aí a Central pega cada linha e redigita esse número no AGHU para conseguir marcar. Depois avisa o paciente pelo WhatsApp e pinta a linha de verde. ' +
      'O ponto fraco é o passo 4: quando o número vem errado, o AGHU responde "solicitação não encontrada" e o pedido trava. ' +
      'Um detalhe importante: o hospital não pode mudar o AGHU, ele é gerido em Brasília. Qualquer solução tem de funcionar ao lado dele.'
  );
}

{
  const s = novo('O problema');
  titulo(s, 'O número da solicitação chega errado');
  citacao(s, 'Meu Deus, só solicitação errada.', 'Equipe da Central, testando linhas da planilha no AGHU durante a reunião de 25/09', 0.6, 1.9, 5.6, 3.2, 40);
  linhasLaudo(
    s,
    [
      { titulo: 'O paciente digita o celular no campo do número', texto: 'O formulário não tem como conferir.' },
      { titulo: 'O AGHU não acha a solicitação', texto: 'A equipe busca o paciente pelo prontuário para corrigir.' },
      { titulo: 'O mesmo exame chega mais de uma vez', texto: 'No extrato da TI: 22 casos de pedido repetido.' },
      { titulo: 'O vai e vem entre planilha e AGHU é manual', texto: 'Copiar, colar, conferir, voltar para a planilha.' },
    ],
    6.9, 1.9, 5.8, { alturaLinha: 1.05 }
  );
  s.addNotes(
    '[~45 s] Na mesma reunião, a Central abriu a planilha e foi testando linhas no AGHU, ao vivo. Uma depois da outra voltava como não encontrada, e a frase foi essa: "Meu Deus, só solicitação errada." ' +
      'O motivo é simples: o paciente coloca o número do celular ou outro número do ticket no campo. O formulário não confere nada. ' +
      'Cada erro vira uma busca pelo prontuário. E há outro problema: o mesmo exame aparece em pedidos diferentes. No extrato que a TI nos mandou encontramos 22 casos.'
  );
}

{
  const s = novo('O problema');
  titulo(s, 'A ordem da fila é a ordem de chegada na planilha');
  citacao(s, 'A prioridade que a gente tem é conforme solicitação naquela planilha.', 'Supervisão da Central de Marcação, 25/09', 0.6, 1.9, 5.6, 3.4, 30);
  linhasLaudo(
    s,
    [
      { titulo: 'Listas de prioridade chegam avulsas', texto: 'A nefrologia manda por mensagem quem faz hemodiálise.' },
      { titulo: 'Exceções ficam na memória da equipe', texto: 'Oncologia, transplante, cirurgia: cada atendente sabe as suas.' },
      { titulo: 'O prazo de 24 horas vive num bloco de notas', texto: 'Quem não responde perde a vaga, se alguém lembrar de olhar.' },
      { titulo: 'A gestão não sabe quantos esperam', texto: 'Nem há quanto tempo, por exame.' },
    ],
    6.9, 1.9, 5.8, { alturaLinha: 1.05 }
  );
  s.addNotes(
    '[~45 s] A segunda dor é a prioridade. Perguntamos como decidem quem é chamado primeiro, e a resposta foi esta: a prioridade é a ordem da planilha. ' +
      'Existem prioridades reais, como os pacientes de hemodiálise da nefrologia, mas elas chegam como listas soltas, por mensagem, e o resto fica na memória de cada atendente. ' +
      'O contato também é informal: o paciente tem 24 horas para responder, e a equipe controla isso abrindo um bloco de notas com os nomes. ' +
      'E a gestão não tem um número para responder quantos estão esperando e há quanto tempo.'
  );
}

{
  const s = novo('O processo');
  titulo(s, 'O processo que validamos com a Central em 06/11');
  const etapas = [
    ['Pedido chega com o nº da solicitação', 'AgendaHC', 'lê do AGHU'],
    ['Conferir se o número existe', 'AgendaHC', 'deixa de ser digitado'],
    ['Tirar repetidos e exames já feitos', 'AgendaHC', 'sinaliza repetidos'],
    ['Ver a prioridade do paciente', 'AgendaHC', 'listas e regras'],
    ['Ver a data de retorno', 'TI', 'falta no extrato'],
    ['Oferecer a data por WhatsApp', 'AgendaHC', 'mensagem pronta'],
    ['24 horas sem resposta: vaga para o próximo', 'AgendaHC', 'avisa o atraso'],
    ['Agendar no AGHU e enviar comprovante e preparo', 'AGHU', 'o AgendaHC registra'],
  ];
  const w = 2.82;
  const h = 1.95;
  const gx = 0.27;
  etapas.forEach(([t, quem, como], i) => {
    const col = i % 4;
    const lin = Math.floor(i / 4);
    const x = 0.6 + col * (w + gx);
    const y = 1.75 + lin * (h + 0.45);
    painel(s, x, y, w, h);
    s.addText(
      [
        { text: `${i + 1}`, options: { fontFace: MONO, bold: true, color: COR.acao, fontSize: 16, breakLine: true } },
        { text: t, options: { bold: true, fontSize: 15, color: COR.tinta } },
      ],
      { x: x + 0.15, y: y + 0.1, w: w - 0.3, h: 1.15, valign: 'top', margin: 0, paraSpaceAfter: 2, isTextBox: true }
    );
    const [ink, bg] = quem === 'AgendaHC' ? [COR.acao, COR.acaoSuave] : quem === 'TI' ? [COR.esperaInk, COR.esperaBg] : [COR.chegadaInk, COR.chegadaBg];
    chip(s, quem, x + 0.15, y + h - 0.5, quem === 'AgendaHC' ? 1.15 : 0.75, ink, bg, 12);
    s.addText(como, { x: x + (quem === 'AgendaHC' ? 1.4 : 1.0), y: y + h - 0.52, w: w - 1.5, h: 0.38, fontSize: 13, color: COR.suave, valign: 'middle', margin: 0, isTextBox: true });
    if (col < 3) seta(s, x + w + 0.02, y + h / 2, x + w + gx - 0.02, y + h / 2);
  });
  s.addText('Fora do escopo, por decisão da Central: remarcação, atendimento presencial e pacientes da regulação do SUS e do estado.', {
    x: 0.6, y: 6.55, w: 12.1, h: 0.35, fontSize: 13, color: COR.suave, margin: 0, isTextBox: true,
  });
  s.addNotes(
    '[~70 s] Em 06/11 sentamos com a área de negócio e validamos este fluxo, passo a passo. ' +
      'O pedido chega; a equipe confere se o número existe e corrige pelo prontuário; tira pedidos repetidos e exames já feitos; vê se o paciente tem prioridade, como oncologia ou transplante; e olha a data de retorno na especialidade. ' +
      'Na segunda linha: oferece a data pelo WhatsApp, o paciente tem 24 horas para responder, e sem resposta a vaga passa para o próximo. Confirmado, a equipe agenda no AGHU e manda o comprovante e o preparo. ' +
      'A Central confirmou a ordem: primeiro o contato, depois a marcação no AGHU. ' +
      'Os selos mostram quem faz cada passo com o nosso sistema. Em azul, o AgendaHC. O passo 5 depende da TI, porque a data de retorno não vem no extrato. E o passo 8 continua no AGHU: o AgendaHC só registra que foi feito.'
  );
}

{
  const s = novo('A solução');
  titulo(s, 'O AgendaHC troca a planilha por uma fila lida do AGHU');
  linhasLaudo(
    s,
    [
      { num: 1, titulo: 'Lê do AGHU', texto: 'Os pedidos vêm do extrato. Ninguém digita o número da solicitação.' },
      { num: 2, titulo: 'Ordena pelas regras da Central', texto: 'Cada linha é um paciente, com todos os exames e o motivo da posição.' },
      { num: 3, titulo: 'Acompanha o contato', texto: 'A chamar, Em contato (24 horas), Sem contato e Finalizados.' },
      { num: 4, titulo: 'Mostra a demanda', texto: 'Painel com pendentes, espera e agendados por unidade.' },
    ],
    0.6, 1.75, 3.75, { alturaLinha: 1.2, tamTitulo: 16, tamTexto: 14 }
  );
  imagem(s, 'fila.png', 4.75, 1.75, 7.95, 4.97, 'Tela da fila de marcação do AgendaHC com dados sintéticos');
  s.addNotes(
    '[~55 s] O AgendaHC é um sistema interno da Central, sem tela para o paciente. ' +
      'Ele lê as solicitações direto do AGHU, então o número da solicitação nunca mais é digitado por ninguém: o problema do número errado deixa de existir. ' +
      'Em vez da planilha, a Central abre esta fila. Cada linha é um paciente, com todos os exames pendentes dele, há quantos dias espera e o motivo da posição. ' +
      'As abas acompanham o contato, incluindo o prazo de 24 horas que hoje está no bloco de notas. E a gestão ganha um painel. ' +
      'Os dados na tela são sintéticos, com a mesma forma do extrato real que a TI nos enviou.'
  );
}

{
  const s = novo('A solução');
  titulo(s, 'Cada posição na fila diz por que está ali');
  s.addText('ORDEM DOS CRITÉRIOS (REGRA DE EXEMPLO)', { x: 0.6, y: 1.8, w: 5.2, h: 0.3, fontSize: 11, bold: true, color: COR.suave, charSpacing: 1.5, margin: 0, isTextBox: true });
  const crit = [
    ['Lista de prioridade', COR.listaInk, COR.listaBg, 'Hemodiálise, oncologia: listas das áreas, com validade'],
    ['Espera > 60 dias', COR.esperaInk, COR.esperaBg, 'Quem passou do limite da unidade'],
    ['Ordem de chegada', COR.chegadaInk, COR.chegadaBg, 'Desempate pela data do pedido'],
  ];
  let y = 2.2;
  s.addShape(pres.shapes.LINE, { x: 0.6, y, w: 5.3, h: 0, line: { color: COR.linhaForte, width: 0.75 } });
  crit.forEach(([nome, ink, bg, d], i) => {
    s.addText(`${i + 1}`, { x: 0.6, y: y + 0.12, w: 0.35, h: 0.4, fontFace: MONO, bold: true, color: COR.acao, fontSize: 16, margin: 0, isTextBox: true });
    chip(s, nome, 1.0, y + 0.14, 2.15, ink, bg, 13);
    s.addText(d, { x: 1.0, y: y + 0.55, w: 4.9, h: 0.4, fontSize: 14, color: COR.suave, margin: 0, isTextBox: true });
    y += 1.05;
    s.addShape(pres.shapes.LINE, { x: 0.6, y, w: 5.3, h: 0, line: { color: COR.linha, width: 0.75 } });
  });
  s.addText(
    'A Central liga, desliga e reordena os critérios, por unidade ou por exame, sem programar. Cada mudança vira uma versão nova, com autor e data.',
    { x: 0.6, y: 5.55, w: 5.3, h: 1.1, fontSize: 15, color: COR.tinta, margin: 0, valign: 'top', isTextBox: true }
  );
  imagem(s, 'reordenacao.png', 7.2, 1.75, 4.62, 4.85, 'Fila reordenada depois de incluir um paciente na lista da nefrologia');
  s.addText('Incluído na lista da nefrologia: do 10º para o 1º lugar.', {
    x: 7.2, y: 6.68, w: 5.5, h: 0.3, fontSize: 12, color: COR.suave, margin: 0, isTextBox: true,
  });
  s.addNotes(
    '[~45 s] O princípio que guiou o projeto é este: ninguém deveria olhar a fila e perguntar "por que este paciente está na frente?". ' +
      'A regra de exemplo tem três critérios em ordem: primeiro quem está na lista de prioridade de uma área, depois quem passou do limite de espera, e por fim a ordem de chegada. ' +
      'Quem decide a ordem é a Central, não o código: liga, desliga, reordena, por unidade ou por exame, e tudo fica versionado. ' +
      'Na tela da direita, a nefrologia incluiu um paciente de hemodiálise: a fila se reordena na hora e ele sobe do décimo para o primeiro lugar, com o motivo à vista.'
  );
}

{
  const s = novo('A solução');
  titulo(s, 'O AGHU continua sendo o sistema oficial');
  painel(s, 0.6, 1.9, 3.2, 2.1);
  s.addText(
    [
      { text: 'AGHU', options: { bold: true, fontSize: 20, color: COR.tinta, breakLine: true } },
      { text: 'Sistema nacional da Ebserh', options: { fontSize: 14, color: COR.suave, breakLine: true } },
      { text: ' ', options: { fontSize: 8, breakLine: true } },
      { text: 'Solicitação, marcação e comprovante continuam aqui.', options: { fontSize: 14, color: COR.tinta } },
    ],
    { x: 0.8, y: 2.05, w: 2.8, h: 1.8, valign: 'top', margin: 0, isTextBox: true }
  );
  seta(s, 3.85, 2.75, 5.0, 2.75, { cor: COR.acao });
  s.addText('só leitura', { x: 3.85, y: 2.35, w: 1.15, h: 0.35, fontSize: 13, bold: true, color: COR.acao, align: 'center', margin: 0, isTextBox: true });
  painel(s, 5.05, 1.9, 3.6, 2.1, { linha: COR.acao });
  s.addText(
    [
      { text: 'AgendaHC', options: { bold: true, fontSize: 20, color: COR.tinta, breakLine: true } },
      { text: 'Banco local do hospital', options: { fontSize: 14, color: COR.suave, breakLine: true } },
      { text: ' ', options: { fontSize: 8, breakLine: true } },
      { text: 'Fila, regras, listas de prioridade, contatos e resultados registrados.', options: { fontSize: 14, color: COR.tinta } },
    ],
    { x: 5.25, y: 2.05, w: 3.2, h: 1.8, valign: 'top', margin: 0, isTextBox: true }
  );
  seta(s, 8.7, 2.75, 9.85, 2.75);
  painel(s, 9.9, 1.9, 2.8, 2.1);
  s.addText(
    [
      { text: 'Central', options: { bold: true, fontSize: 20, color: COR.tinta, breakLine: true } },
      { text: 'Quatro perfis', options: { fontSize: 14, color: COR.suave, breakLine: true } },
      { text: ' ', options: { fontSize: 8, breakLine: true } },
      { text: 'Gestão, marcador, área solicitante e administrador.', options: { fontSize: 14, color: COR.tinta } },
    ],
    { x: 10.1, y: 2.05, w: 2.4, h: 1.8, valign: 'top', margin: 0, isTextBox: true }
  );
  s.addShape(pres.shapes.LINE, { x: 11.3, y: 4.05, w: 0, h: 0.55, line: { color: COR.linhaForte, width: 1.5, dashType: 'dash' } });
  s.addShape(pres.shapes.LINE, { x: 2.2, y: 4.6, w: 9.1, h: 0, line: { color: COR.linhaForte, width: 1.5, dashType: 'dash' } });
  seta(s, 2.2, 4.6, 2.2, 4.05, { tracejado: true });
  s.addText('a marcação é feita no AGHU, como hoje', { x: 3.5, y: 4.67, w: 6.5, h: 0.35, fontSize: 13, color: COR.suave, align: 'center', margin: 0, isTextBox: true });
  linhasLaudo(s, [], 0.6, 5.55, 12.1);
  const fatos = [
    ['Login', 'usuário de rede do hospital (AD)'],
    ['Dados', 'só o mínimo do paciente (LGPD)'],
    ['Auditoria', 'toda alteração com autor e hora'],
    ['Base', 'Framework SETISD do HC'],
  ];
  fatos.forEach(([t, d], i) => {
    s.addText(
      [
        { text: t, options: { bold: true, fontSize: 14, color: COR.tinta, breakLine: true } },
        { text: d, options: { fontSize: 13, color: COR.suave } },
      ],
      { x: 0.6 + i * 3.05, y: 5.7, w: 2.9, h: 0.75, valign: 'top', margin: 0, isTextBox: true }
    );
  });
  s.addNotes(
    '[~45 s] Uma decisão de arquitetura que veio da conversa com a TI: o AGHU não muda e o AgendaHC nunca grava nada nele. ' +
      'Ele só lê as solicitações. Tudo o que o AgendaHC produz, como a fila, as regras, as listas e o registro de cada contato, fica num banco local do hospital. ' +
      'A marcação continua sendo feita no AGHU, que emite o comprovante, como hoje. ' +
      'Por baixo: login com o usuário de rede, dados mínimos do paciente, auditoria de cada alteração e o Framework SETISD, o padrão da TI do HC, para que a equipe deles consiga manter o sistema.'
  );
}

{
  const s = novo('Demonstração', 'ESCURO');
  s.addText('Agora o sistema em uso', { x: 0.9, y: 2.6, w: 11.5, h: 1.0, fontSize: 48, bold: true, color: COR.branco, margin: 0, isTextBox: true });
  s.addText('Vídeo de 3min24s. Dados sintéticos com a forma do extrato do AGHU.', { x: 0.9, y: 3.7, w: 11.5, h: 0.5, fontSize: 20, color: COR.faixa30, margin: 0, isTextBox: true });
  s.addNotes(
    '[~10 s] Agora vocês vão ver o sistema em uso, do login ao painel da gestão, seguindo o fluxo que acabamos de mostrar. ' +
      '(Roda o vídeo; a fala dele está em pitch/demo/roteiro-video.md. Se o vídeo ficar para o fim da apresentação, mova este slide para depois dos próximos passos.)'
  );
}

{
  const s = novo('Validação');
  titulo(s, 'O que a Central disse ao ver o protótipo, em 27/11');
  citacao(s, 'Muito bom o layout… não tá muito longe do que a gente tava pedindo.', 'Liderança técnica da SETISD (TI do HC)', 0.6, 1.85, 5.6, 1.9, 24);
  citacao(s, 'Às vezes do nada abre 5 vagas e a gente precisa fazer esse corte.', 'Chefe da unidade de regulação, sobre a linha de vagas abertas', 0.6, 3.95, 5.6, 1.9, 24);
  imagem(s, 'vagas.png', 6.75, 1.85, 5.95, 3.84, 'Fila de USG axila com a linha de corte de 5 vagas abertas');
  s.addText('Pedidos dessa reunião, entregues na demonstração de 04/12: agendados no painel, filtro por período, município e antecedência na tela do paciente.', {
    x: 6.75, y: 5.85, w: 5.95, h: 0.85, fontSize: 14, color: COR.tinta, margin: 0, valign: 'top', isTextBox: true,
  });
  s.addNotes(
    '[~50 s] Mostramos o protótipo para a Central e para a TI em 27/11. A liderança técnica da SETISD disse que o layout estava muito bom e não muito longe do que eles pediam. ' +
      'A chefia da regulação gostou especialmente da linha de vagas abertas: quando abrem cinco vagas de repente, a equipe precisa fazer esse corte, e a tela mostra exatamente quem chamar. ' +
      'Também gostou do filtro por unidade, para dividir o trabalho entre os marcadores. ' +
      'Saímos dessa reunião com pedidos concretos, e todos entraram na segunda demonstração, em 04/12, que correu bem.'
  );
}

{
  const s = novo('Validação');
  titulo(s, 'O painel responde quantos esperam e há quanto tempo');
  imagem(s, 'painel.png', 0.6, 1.8, 8.0, 2.84, 'Painel da gestão com pendentes, espera e agendados');
  citacao(s, 'Em média a gente demora 27 dias… temos 193 pacientes pendentes.', 'Chefe da unidade de regulação, sobre como usaria o painel para responder a uma demanda judicial', 9.05, 1.8, 3.65, 3.6, 20);
  s.addText('Pendentes, espera mediana e máxima, agendados e contatos em atraso, por unidade e por período. Exporta em CSV.', {
    x: 0.6, y: 4.95, w: 8.0, h: 0.8, fontSize: 15, color: COR.tinta, margin: 0, valign: 'top', isTextBox: true,
  });
  s.addNotes(
    '[~40 s] O painel nasceu de uma pergunta da gestão, e a chefia da regulação deu o caso de uso sem pensar: quando chega uma demanda judicial, é preciso responder algo como "em média demoramos 27 dias, temos 193 pacientes pendentes". ' +
      'Hoje esse número não existe. No painel ele está pronto, por unidade e por período, e sai em CSV. ' +
      'Os números da tela vêm dos dados sintéticos, não do hospital.'
  );
}

{
  const s = novo('Validação');
  titulo(s, 'Onde o protótipo está hoje');
  const stats = [
    ['576', 'itens de exame no extrato', 'mesma forma do extrato do AGHU (ago–set/2026), com identificadores fictícios'],
    ['415', 'pacientes', 'em 49 tipos de exame da UDI e da fonoaudiologia'],
    ['38', 'testes automatizados passando', 'ordenação, regras, registros e perfis de acesso'],
    ['11/11', 'pilares do auditor do Framework SETISD', 'o padrão exigido pela TI do HC'],
  ];
  stats.forEach(([n, r, d], i) => {
    const x = 0.6 + (i % 2) * 6.15;
    const y = 1.8 + Math.floor(i / 2) * 1.75;
    painel(s, x, y, 5.95, 1.55);
    s.addText(n, { x: x + 0.25, y: y + 0.2, w: 2.2, h: 1.1, fontFace: MONO, bold: true, fontSize: 40, color: COR.tinta, valign: 'middle', margin: 0, isTextBox: true });
    s.addText(
      [
        { text: r, options: { bold: true, fontSize: 16, color: COR.tinta, breakLine: true } },
        { text: d, options: { fontSize: 13, color: COR.suave } },
      ],
      { x: x + 2.6, y: y + 0.2, w: 3.15, h: 1.15, valign: 'middle', margin: 0, isTextBox: true }
    );
  });
  painel(s, 0.6, 5.4, 12.1, 1.25, { fill: COR.esperaBg, linha: COR.esperaBg });
  s.addText(
    [
      { text: 'Ainda é exemplo, e a tela diz isso: ', options: { bold: true, color: COR.esperaInk, fontSize: 15 } },
      { text: 'a ordem dos critérios, as listas de prioridade, os textos de preparo, as combinações de exames e o município dos pacientes. Telefone e data de retorno não vêm no extrato.', options: { color: COR.tinta, fontSize: 15 } },
    ],
    { x: 0.85, y: 5.5, w: 11.6, h: 1.05, valign: 'middle', margin: 0, isTextBox: true }
  );
  s.addNotes(
    '[~35 s] Em números: o protótipo roda sobre um extrato com 576 itens de exame e 415 pacientes, com a mesma forma do extrato real que a TI tirou do AGHU. O real fica fora do repositório. ' +
      'São 38 testes automatizados passando e os 11 pilares do auditor do Framework SETISD. ' +
      'E somos claros sobre o que ainda é exemplo: as regras, as listas, os preparos e os municípios precisam ser validados pela Central e pela UDI. Os protocolos de preparo oficiais ainda não chegaram.'
  );
}

{
  const s = novo('Próximos passos');
  titulo(s, 'O que falta para usar na Central');
  const passos = [
    ['A TI inclui telefone, município e data de retorno no extrato', 'Com eles, retorno e distância entram na ordem da fila e a mensagem já sai com o telefone certo.', 'TI do HC'],
    ['Aposentar o formulário do paciente', 'Com a fila lida do AGHU, o formulário só traz esses três dados. Sem ele, acaba a redigitação.', 'Central e TI'],
    ['Piloto com um exame', 'Uma fila real, com a regra e os preparos oficiais da UDI, e a decisão sobre quem não responde em 24 horas.', 'Central de Marcação'],
  ];
  let y = 1.85;
  s.addShape(pres.shapes.LINE, { x: 0.6, y, w: 12.1, h: 0, line: { color: COR.linhaForte, width: 0.75 } });
  passos.forEach(([t, d, quem], i) => {
    s.addText(`${i + 1}`, { x: 0.6, y: y + 0.2, w: 0.6, h: 0.6, fontFace: MONO, bold: true, fontSize: 30, color: COR.acao, margin: 0, valign: 'top', isTextBox: true });
    s.addText(
      [
        { text: t, options: { bold: true, fontSize: 19, color: COR.tinta, breakLine: true } },
        { text: d, options: { fontSize: 15, color: COR.suave } },
      ],
      { x: 1.3, y: y + 0.2, w: 8.6, h: 1.1, valign: 'top', margin: 0, paraSpaceAfter: 4, isTextBox: true }
    );
    s.addText(quem, { x: 10.2, y: y + 0.22, w: 2.5, h: 0.4, fontSize: 14, bold: true, color: COR.suave, align: 'right', margin: 0, isTextBox: true });
    y += 1.6;
    s.addShape(pres.shapes.LINE, { x: 0.6, y, w: 12.1, h: 0, line: { color: COR.linha, width: 0.75 } });
  });
  s.addNotes(
    '[~55 s] Para terminar, o que falta para o AgendaHC sair do protótipo. Três passos, cada um com dono. ' +
      'Primeiro, a TI incluir no extrato do AGHU o telefone, o município e a data de retorno. Hoje o município vem fixo como Recife e o telefone é genérico. Com esses campos, a data de retorno e a distância entram na ordenação. ' +
      'Segundo, com isso o formulário do paciente pode ser aposentado, e com ele a redigitação. ' +
      'Terceiro, um piloto com um único exame, usando a regra e os preparos oficiais da UDI. Para o piloto, a Central ainda precisa decidir o que acontece com o paciente que não responde em 24 horas: volta para o fim da fila ou é cancelado depois de algumas tentativas.'
  );
}

{
  const s = novo('Encerramento', 'ESCURO');
  s.addText('Obrigado', { x: 0.9, y: 2.5, w: 11, h: 1.0, fontSize: 54, bold: true, color: COR.branco, margin: 0, isTextBox: true });
  s.addText('Perguntas?', { x: 0.9, y: 3.55, w: 11, h: 0.6, fontSize: 26, color: COR.faixa30, margin: 0, isTextBox: true });
  s.addText([{ text: 'AgendaHC, Equipe 3, IESI, CIn-UFPE', options: { breakLine: true } }, { text: 'Central de Marcação de Exames do HC-UFPE' }], {
    x: 0.9, y: 5.6, w: 9, h: 0.8, fontSize: 15, color: COR.faixa30, margin: 0, paraSpaceAfter: 4, isTextBox: true,
  });
  s.addNotes('[~10 s] Obrigado. Ficamos à disposição para perguntas.');
}

pres.writeFile({ fileName: SAIDA }).then((f) => console.log('salvo', f));
