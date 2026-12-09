# Roteiro de fala: apresentação final do AgendaHC

Fala de cerca de 9min40s, sem contar o vídeo da demonstração (3min24s, com roteiro próprio em `demo/roteiro-video.md`). O mesmo texto está nas notas do apresentador de cada slide em `AgendaHC-pitch.pptx`.

| Slide | Título | Começa em | Duração |
|---|---|---|---|
| 1 | Capa | 0:00 | 20 s |
| 2 | Hoje, cada pedido de exame é digitado duas vezes | 0:20 | 55 s |
| 3 | O número da solicitação chega errado | 1:15 | 45 s |
| 4 | A ordem da fila é a ordem de chegada na planilha | 2:00 | 45 s |
| 5 | O processo que validamos com a Central em 06/11 | 2:45 | 70 s |
| 6 | O AgendaHC troca a planilha por uma fila lida do AGHU | 3:55 | 55 s |
| 7 | Cada posição na fila diz por que está ali | 4:50 | 45 s |
| 8 | O AGHU continua sendo o sistema oficial | 5:35 | 45 s |
| 9 | Agora o sistema em uso | 6:20 | 10 s |
| 10 | O que a Central disse ao ver o protótipo, em 27/11 | 6:30 | 50 s |
| 11 | O painel responde quantos esperam e há quanto tempo | 7:20 | 40 s |
| 12 | Onde o protótipo está hoje | 8:00 | 35 s |
| 13 | O que falta para usar na Central | 8:35 | 55 s |
| 14 | Obrigado | 9:30 | 10 s |

Os tempos de início não contam o vídeo: se ele rodar no slide 9, some 3min24s a partir do slide 10.

## Se os 10 minutos incluírem o vídeo

Corte na fala, nesta ordem, até caber:

1. Slides 3 e 4: fique com as citações e uma frase de cada (cerca de 40 s a menos).
2. Slide 5: leia só os passos 1, 4, 6 e 8 e explique os selos (cerca de 30 s).
3. Slide 8: diga só a primeira frase (cerca de 25 s).
4. Slides 11 e 12: o vídeo já mostra o painel; fique com a citação do slide 11 e os números do 12 (cerca de 40 s).
5. Slide 6: o vídeo mostra a fila; diga só que ela é lida do AGHU e que cada linha é um paciente (cerca de 30 s).

Com os cinco cortes, a fala cai para cerca de 6min55s, e com o vídeo a apresentação fica em cerca de 10min20s.

## 1. Capa

_0:00, cerca de 20 s_

Boa tarde. Somos a equipe 3 e vamos apresentar o AgendaHC, um sistema interno para a Central de Marcação de Exames do HC-UFPE. Nos próximos dez minutos: como a marcação de exames funciona hoje, o processo que validamos com a Central, o que construímos e o que a Central já disse sobre ele.

## 2. Hoje, cada pedido de exame é digitado duas vezes

_0:20, cerca de 55 s_

Este é o caminho de um pedido de exame hoje, que a própria Central nos mostrou em 25/09. O médico pede o exame no AGHU, o sistema nacional da Ebserh, e o paciente sai com um ticket. Com o ticket, o paciente preenche um formulário e digita o número da solicitação. As respostas caem numa planilha. Aí a Central pega cada linha e redigita esse número no AGHU para conseguir marcar. Depois avisa o paciente pelo WhatsApp e pinta a linha de verde. O ponto fraco é o passo 4: quando o número vem errado, o AGHU responde "solicitação não encontrada" e o pedido trava. Um detalhe importante: o hospital não pode mudar o AGHU, ele é gerido em Brasília. Qualquer solução tem de funcionar ao lado dele.

## 3. O número da solicitação chega errado

_1:15, cerca de 45 s_

Na mesma reunião, a Central abriu a planilha e foi testando linhas no AGHU, ao vivo. Uma depois da outra voltava como não encontrada, e a frase foi essa: "Meu Deus, só solicitação errada." O motivo é simples: o paciente coloca o número do celular ou outro número do ticket no campo. O formulário não confere nada. Cada erro vira uma busca pelo prontuário. E há outro problema: o mesmo exame aparece em pedidos diferentes. No extrato que a TI nos mandou encontramos 22 casos.

## 4. A ordem da fila é a ordem de chegada na planilha

_2:00, cerca de 45 s_

A segunda dor é a prioridade. Perguntamos como decidem quem é chamado primeiro, e a resposta foi esta: a prioridade é a ordem da planilha. Existem prioridades reais, como os pacientes de hemodiálise da nefrologia, mas elas chegam como listas soltas, por mensagem, e o resto fica na memória de cada atendente. O contato também é informal: o paciente tem 24 horas para responder, e a equipe controla isso abrindo um bloco de notas com os nomes. E a gestão não tem um número para responder quantos estão esperando e há quanto tempo.

## 5. O processo que validamos com a Central em 06/11

_2:45, cerca de 70 s_

Em 06/11 sentamos com a área de negócio e validamos este fluxo, passo a passo. O pedido chega; a equipe confere se o número existe e corrige pelo prontuário; tira pedidos repetidos e exames já feitos; vê se o paciente tem prioridade, como oncologia ou transplante; e olha a data de retorno na especialidade. Na segunda linha: oferece a data pelo WhatsApp, o paciente tem 24 horas para responder, e sem resposta a vaga passa para o próximo. Confirmado, a equipe agenda no AGHU e manda o comprovante e o preparo. A Central confirmou a ordem: primeiro o contato, depois a marcação no AGHU. Os selos mostram quem faz cada passo com o nosso sistema. Em azul, o AgendaHC. O passo 5 depende da TI, porque a data de retorno não vem no extrato. E o passo 8 continua no AGHU: o AgendaHC só registra que foi feito.

## 6. O AgendaHC troca a planilha por uma fila lida do AGHU

_3:55, cerca de 55 s_

O AgendaHC é um sistema interno da Central, sem tela para o paciente. Ele lê as solicitações direto do AGHU, então o número da solicitação nunca mais é digitado por ninguém: o problema do número errado deixa de existir. Em vez da planilha, a Central abre esta fila. Cada linha é um paciente, com todos os exames pendentes dele, há quantos dias espera e o motivo da posição. As abas acompanham o contato, incluindo o prazo de 24 horas que hoje está no bloco de notas. E a gestão ganha um painel. Os dados na tela são sintéticos, com a mesma forma do extrato real que a TI nos enviou.

## 7. Cada posição na fila diz por que está ali

_4:50, cerca de 45 s_

O princípio que guiou o projeto é este: ninguém deveria olhar a fila e perguntar "por que este paciente está na frente?". A regra de exemplo tem três critérios em ordem: primeiro quem está na lista de prioridade de uma área, depois quem passou do limite de espera, e por fim a ordem de chegada. Quem decide a ordem é a Central, não o código: liga, desliga, reordena, por unidade ou por exame, e tudo fica versionado. Na tela da direita, a nefrologia incluiu um paciente de hemodiálise: a fila se reordena na hora e ele sobe do décimo para o primeiro lugar, com o motivo à vista.

## 8. O AGHU continua sendo o sistema oficial

_5:35, cerca de 45 s_

Uma decisão de arquitetura que veio da conversa com a TI: o AGHU não muda e o AgendaHC nunca grava nada nele. Ele só lê as solicitações. Tudo o que o AgendaHC produz, como a fila, as regras, as listas e o registro de cada contato, fica num banco local do hospital. A marcação continua sendo feita no AGHU, que emite o comprovante, como hoje. Por baixo: login com o usuário de rede, dados mínimos do paciente, auditoria de cada alteração e o Framework SETISD, o padrão da TI do HC, para que a equipe deles consiga manter o sistema.

## 9. Agora o sistema em uso

_6:20, cerca de 10 s_

Agora vocês vão ver o sistema em uso, do login ao painel da gestão, seguindo o fluxo que acabamos de mostrar. (Roda o vídeo; a fala dele está em pitch/demo/roteiro-video.md. Se o vídeo ficar para o fim da apresentação, mova este slide para depois dos próximos passos.)

## 10. O que a Central disse ao ver o protótipo, em 27/11

_6:30, cerca de 50 s_

Mostramos o protótipo para a Central e para a TI em 27/11. A liderança técnica da SETISD disse que o layout estava muito bom e não muito longe do que eles pediam. A chefia da regulação gostou especialmente da linha de vagas abertas: quando abrem cinco vagas de repente, a equipe precisa fazer esse corte, e a tela mostra exatamente quem chamar. Também gostou do filtro por unidade, para dividir o trabalho entre os marcadores. Saímos dessa reunião com pedidos concretos, e todos entraram na segunda demonstração, em 04/12, que correu bem.

## 11. O painel responde quantos esperam e há quanto tempo

_7:20, cerca de 40 s_

O painel nasceu de uma pergunta da gestão, e a chefia da regulação deu o caso de uso sem pensar: quando chega uma demanda judicial, é preciso responder algo como "em média demoramos 27 dias, temos 193 pacientes pendentes". Hoje esse número não existe. No painel ele está pronto, por unidade e por período, e sai em CSV. Os números da tela vêm dos dados sintéticos, não do hospital.

## 12. Onde o protótipo está hoje

_8:00, cerca de 35 s_

Em números: o protótipo roda sobre um extrato com 576 itens de exame e 415 pacientes, com a mesma forma do extrato real que a TI tirou do AGHU. O real fica fora do repositório. São 38 testes automatizados passando e os 11 pilares do auditor do Framework SETISD. E somos claros sobre o que ainda é exemplo: as regras, as listas, os preparos e os municípios precisam ser validados pela Central e pela UDI. Os protocolos de preparo oficiais ainda não chegaram.

## 13. O que falta para usar na Central

_8:35, cerca de 55 s_

Para terminar, o que falta para o AgendaHC sair do protótipo. Três passos, cada um com dono. Primeiro, a TI incluir no extrato do AGHU o telefone, o município e a data de retorno. Hoje o município vem fixo como Recife e o telefone é genérico. Com esses campos, a data de retorno e a distância entram na ordenação. Segundo, com isso o formulário do paciente pode ser aposentado, e com ele a redigitação. Terceiro, um piloto com um único exame, usando a regra e os preparos oficiais da UDI. Para o piloto, a Central ainda precisa decidir o que acontece com o paciente que não responde em 24 horas: volta para o fim da fila ou é cancelado depois de algumas tentativas.

## 14. Obrigado

_9:30, cerca de 10 s_

Obrigado. Ficamos à disposição para perguntas.
