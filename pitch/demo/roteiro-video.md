# Roteiro do vídeo de demonstração

Arquivo: `agendahc-demo.mp4` (1920×1080, 30 fps, sem áudio, 3min24s). O apresentador lê o texto abaixo ao vivo, por cima do vídeo. Cada capítulo aparece numerado na legenda da tela; a coluna "Início" é o instante em que a legenda muda. O texto de cada trecho cabe no tempo dele com folga, num ritmo calmo (cerca de 2 palavras por segundo).

Tudo o que aparece é sintético: nomes, prontuários e números de solicitação são fictícios, com a mesma estrutura do extrato enviado pela TI do HC.

| Início | Legenda na tela | Duração |
| :--- | :--- | ---: |
| 00:00 | 01 Entrada com o usuário de rede | 8 s |
| 00:08 | 02 Uma linha por paciente, com todos os exames pendentes | 11 s |
| 00:19 | 03 Busca pelo número da solicitação | 8 s |
| 00:27 | 04 Fila por exame e vagas abertas | 20 s |
| 00:48 | 05 Contato com o paciente e mensagem pronta | 20 s |
| 01:08 | 06 Prazo de 24 horas para a resposta | 9 s |
| 01:17 | 07 Agendado no AGHU, com o preparo na mensagem | 16 s |
| 01:33 | 08 Lista de prioridade: a fila se reordena na hora | 39 s |
| 02:12 | 09 Regras da Central, ajustadas sem programar | 38 s |
| 02:49 | 10 Painel da gestão | 18 s |
| 03:07 | 11 Perfil Marcador: regras só para leitura | 17 s |

## Fala

**00:00 Entrada.** Este é o AgendaHC. A equipe da Central entra com o mesmo usuário de rede que já usa no hospital.

**00:08 A fila.** A planilha vira uma fila. Cada linha é um paciente, com todos os exames pendentes dele e o motivo da posição. O mesmo exame pedido duas vezes aparece como "pedido repetido".

**00:19 Busca.** O paciente chega com o número do ticket. A busca acha o pedido direto, sem passar pelo AGHU.

**00:27 Vagas abertas.** Abriram cinco vagas de USG axila. Filtramos o exame, informamos cinco, e a linha de corte mostra quem chamar agora: uma vaga por paciente. Com zero vagas, a tela avisa que a agenda está fechada, mas a fila continua visível.

**00:48 Contato.** Abrimos o primeiro da fila e registramos "Em contato", com a data oferecida. A mensagem para o WhatsApp sai pronta, com exame, data e horário. Se o registro foi engano, "Desfazer" devolve o paciente à posição dele.

**01:08 Prazo de 24 horas.** Esta aba substitui o bloco de notas. Passadas 24 horas sem resposta, a linha fica vermelha e avisa para oferecer a vaga ao próximo.

**01:17 Agendado.** Com a confirmação do paciente, a marcação continua sendo feita no AGHU. Aqui só registramos "Agendado" e a data. A mensagem já traz o lugar do preparo, que espera os protocolos oficiais da UDI.

**01:33 Lista de prioridade.** A nefrologia pede prioridade para um paciente em hemodiálise. Incluímos com área, motivo e validade, e a fila se reordena na frente do marcador: ele sobe da 17ª para a 1ª posição, com o motivo à vista. É a lista que hoje chega avulsa, por mensagem.

**02:12 Regras.** As regras são da Central, não do código. Um critério liga e desliga com um clique, como "município distante". Um exame pode ter regra própria. A área cola a lista de prontuários de uma vez, com validade. A antecedência por município fica nesta tabela, e toda alteração entra no histórico, com quem fez e quando.

**02:49 Painel.** O painel responde às perguntas da gestão: quantos pedidos estão pendentes, quanto tempo esperam e quantos já foram agendados. Dá para filtrar os últimos 30 ou 60 dias e exportar o resumo em CSV.

**03:07 Perfis.** Cada perfil faz só o que lhe cabe. O marcador consulta as regras, mas não consegue alterá-las; isso fica com a gestão da Central.

## Como regravar

Requisitos: Xvfb, ffmpeg, Node 22 com Playwright e o Chromium pré-instalado, uv. Com o protótipo rodando (`Framework-SETISD/dev.sh`, Vite em http://127.0.0.1:5173):

```bash
cd Framework-SETISD && uv run python docs/prototipo/ajustar_dados_sinteticos.py --ate AAAA-MM-DD
```

Use a véspera da gravação como data. Depois apague `data/app.db` e reinicie o backend logo antes de gravar: os registros de exemplo da aba "Em contato" são criados com horários relativos à subida do sistema.

```bash
bash pitch/demo/gravar.sh
```

`gravar.sh` sobe um Xvfb de 1920×1080, roda `gravar_demo.js` (Chromium em modo app, escala 1,33, cursor e legendas desenhados na página) e passa o bruto por `montar_video.sh` (H.264, CRF 26). `capitulos.json` guarda o instante de cada legenda. Para conferir o roteiro sem gravar, `MODO=ensaio node pitch/demo/gravar_demo.js` roda em modo headless acelerado e salva uma captura por etapa em `pitch/demo/ensaio/`.

Antes de gravar, confira se os nomes usados pelo script ainda existem na fila (o paciente agendado no capítulo 7 é escolhido pelo nome). Se os dados sintéticos mudarem, ajuste em `gravar_demo.js`.
