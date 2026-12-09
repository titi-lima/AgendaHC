# AgendaHC · protótipo v0.1.0

Protótipo da fila priorizada de solicitações de exame da Central de Marcação do HC-UFPE, construído sobre o Framework SETISD (FastAPI + Vue 3). Uso interno: não há tela para o paciente e o AGHU continua sendo o sistema oficial (o AgendaHC só lê).

Roteiro da apresentação e perguntas para a Central e a TI: [roteiro-demo.md](roteiro-demo.md).

## Telas

| Tela | O que mostra |
| :--- | :--- |
| [Entrada](screenshots/00-login.png) | Login com o usuário de rede. O perfil vem da tabela local, não do AD. |
| [Fila de marcação](screenshots/01-fila.png) | Pacientes ordenados pela regra da unidade, todos os exames pendentes de cada um, espera, motivo da posição, alerta de combinação e de pedido repetido. Abas por situação do contato. Busca por nome, prontuário ou número da solicitação. Exporta CSV. |
| [Fila por exame com vagas](screenshots/10-fila-exame-vagas.png) | Filtro por exame, regra própria do exame e "Vagas abertas": a linha de corte mostra quem chamar agora. Sem vagas, a fila mostra o aviso da RN-05. |
| [Em contato (24 horas)](screenshots/11-em-contato.png) | Quem está aguardando resposta, há quanto tempo e quem fez o contato. Passadas 24 horas, a linha avisa para oferecer a vaga ao próximo. |
| [Mensagem ao paciente](screenshots/12-mensagem-whatsapp.png) | Mensagem pronta para colar no WhatsApp com o exame, a data e o preparo. O sistema não envia nada. |
| [Detalhe do paciente](screenshots/02-detalhe-combinacao.png) | Exames, combinação de exames com orientação, lista de prioridade, dados ausentes no extrato e histórico. |
| [Incluir na lista](screenshots/03a-incluir-prioridade.png) · [reordenação](screenshots/03-reordenacao-prioridade.png) | A inclusão exige área, motivo e "Vale para" visível. Ao confirmar, a fila se reordena na frente do marcador, a linha mostra quantas posições subiu e o aviso oferece "Desfazer". |
| [Registrar resultado](screenshots/04-registrar-resultado.png) · [depois](screenshots/05-apos-registro.png) | O marcador registra "Agendado no AGHU" com a data (ou "Cancelado" com o motivo); o paciente sai da fila, o aviso oferece "Desfazer" e tudo fica no histórico e na auditoria. |
| [Painel da gestão](screenshots/06-painel.png) | Pendentes, espera acima do limite, espera da lista de prioridade contra os demais, contatos com prazo vencido e distribuição da espera por unidade. Exporta o resumo em CSV. |
| [Usuários e perfis](screenshots/14-usuarios-perfis.png) | Só para o administrador: cadastro a partir do AD, troca de perfil e área, desativação, e a matriz do que cada perfil pode fazer. |
| [Tela menor (1366×768)](screenshots/09-compacto-1366.png) | Com o detalhe aberto, data e status passam para a linha de baixo; o status mostra a hora do contato. |
| [Regras de prioridade](screenshots/07-regras.png) · [lista colada](screenshots/13-regras-lista-colada.png) · [histórico](screenshots/08-regras-listas.png) | Ordem dos critérios por unidade e por exame (versionada), lista de prioridade com validade (um a um ou colando a lista da área), preparo por exame, combinações e histórico de alterações vindo da auditoria. Ao voltar para a fila depois de mudar uma regra, as linhas deslizam para a nova posição. |

## O que é real e o que é exemplo

- **Dados do repositório:** `data/solicitacoes_sinteticas.csv` tem a mesma estrutura e distribuição do extrato anonimizado do AGHU enviado pela TI do HC (576 itens, 415 pacientes, 49 exames, ago–set/2026), mas prontuários, nomes, códigos de solicitação e profissionais são fictícios. As datas são deslocadas para que a solicitação mais recente seja da véspera da demonstração, então a espera (contada até hoje) fica parecida com a do extrato recém-tirado. Para deslocar de novo: `uv run python docs/prototipo/ajustar_dados_sinteticos.py --ate AAAA-MM-DD`. As capturas de tela usam esses dados.
- **Extrato real:** fica fora do Git (`data/solicitacoes.csv` está no `.gitignore`). Para usá-lo localmente, baixe o CSV do Drive da turma e aponte `SOLICITACAO_CSV_PATH` para ele no `.env`.
- **Exemplo (marcado como tal na interface):** a ordem dos critérios, os 6 pacientes da lista de prioridade (nefrologia/oncologia), as 6 combinações de exames (montadas a partir dos pares mais frequentes no extrato), os textos de preparo e 11 registros de contato e resultado (feitos pelo usuário "sistema", com horários relativos ao momento em que o sistema sobe). Tudo precisa ser validado com a Central e a UDI. Os textos de preparo de exemplo não entram na mensagem ao paciente.
- **Prazo de 24 horas:** veio da validação com a Central em 06/11/2026 (o paciente tem 24 horas para confirmar a data oferecida; sem resposta, a vaga vai para o próximo). O que acontece depois com o paciente ainda está em aberto (ver o roteiro).
- **Município (inventado):** no extrato da TI a coluna `cidade` vem fixa em "Recife" e o telefone vem genérico nas 576 linhas. Para mostrar a antecedência por município (RN-04), o CSV sintético distribui 20 municípios de Pernambuco entre os pacientes (`docs/prototipo/ajustar_dados_sinteticos.py`). A tabela de antecedência em Regras é exemplo. Em produção o município continua dependendo da TI (D5).
- **Ausente:** data de retorno e telefone válido não estão no extrato. A interface diz isso em vez de inventar.

## Perfis de acesso

O acesso segue a CARE-RF002. O AD diz quem é a pessoa; a tabela local `usuarios_sistema` diz o que ela pode fazer, e é lida a cada requisição.

| Perfil | Pode |
| :--- | :--- |
| Administrador | Tudo, inclusive cadastrar usuários e perfis (tela Usuários e perfis) |
| Gestão da Central | Fila, registro de resultados, painel, regras, vagas, preparo, municípios e lista de prioridade |
| Marcador | Fila, registro de resultados, painel e leitura das regras |
| Área solicitante | Painel, leitura das regras e a lista de prioridade da própria área |

Contas de teste do provedor mock (senha igual ao usuário): `admin`, `gestor`, `marcador`, `nefrologia`. Com AD real, quem está no grupo de administradores do AD entra como administrador mesmo sem cadastro, para conseguir cadastrar os primeiros usuários.

## Como rodar

```bash
cp .env.example .env
```

```bash
./dev.sh
```

Se você já rodou uma versão anterior, apague `data/app.db` antes: o banco local não tem migração e é recriado com os exemplos na subida. Por padrão o sistema lê `data/solicitacoes_sinteticas.csv`. Acesse http://localhost:5173 com o login mock `admin` / `admin`. Na primeira execução o sistema cria as regras e listas de exemplo em `data/app.db`.

Testes e auditoria do framework:

```bash
uv run pytest
```

```bash
uv run python audit_framework.py .
```

Resultado atual: 38 testes passando e 11/11 pilares do auditor. O `audit_framework.py` do framework tem um erro na função `colorize` (usa `ENDC` em vez de `Colors.ENDC`) e para antes do relatório; o resultado acima foi obtido sem alterar o arquivo, definindo `ENDC` antes de executá-lo.

## Capturas de tela

Com o sistema rodando em http://127.0.0.1:8000 e o Playwright instalado (`pip install playwright`, usa o Chrome da máquina):

```bash
python docs/prototipo/capturar_telas.py
```

O script percorre o fluxo (fila, detalhe, inclusão e desfazer, registro e desfazer, painel, regras, fila por exame com vagas, aba Em contato, mensagem ao paciente, lista colada, usuários e perfis, tela de 1366×768) e salva em `docs/prototipo/screenshots/`. Rode com `data/app.db` limpo.

## Achados no extrato e na consulta do AGHU

1. Na consulta enviada, `... LIKE 'UNIDADE DE DIAGNÓSTICO POR IMAGEM%' OR ... LIKE '%UDI%' AND criado_em >= ...` aplica o filtro de 60 dias só à segunda condição (precedência do `AND`). A versão em `src/providers/sql/solicitacao/` usa parênteses.
2. `LIKE '%UDI%'` também casa com "FONOAUDIOLOGIA" (fono**audi**ologia): 72 itens de fonoaudiologia entram por acaso. Precisa confirmar se a Central marca esses exames.
3. Há exames repetidos para o mesmo paciente em solicitações diferentes (22 pares; ex.: dois "Anatomopatológico - mama" no mesmo dia), que a fila sinaliza como "Pedido repetido", e 14 itens sem prontuário.
5. Hipóteses para a TI sobre a consulta (unidade executora, situação do item) estão no [roteiro](roteiro-demo.md). Nada foi alterado na consulta por falta de acesso ao esquema.
4. O CSV do Drive vem com cada linha inteira entre aspas (aspas duplicadas dentro). Foi convertido para CSV comum antes de usar.

## Arquivos principais

- Backend: `src/controllers/fila_controller.py` (ordenação, abas e prazo de 24 horas, combinações e pedidos repetidos, painel), `src/routers/fila.py` (fila, registro individual, em lote e desfazer), `src/routers/regras.py` (regras por unidade e exame, lista de prioridade, vagas, preparo, histórico), `src/models/agenda.py`, `src/providers/*/solicitacao_*`.
- Frontend: `frontend/src/views/Fila.vue`, `Painel.vue`, `Regras.vue`, `frontend/src/components/DetalhePaciente.vue`.
- Testes: `tests/test_prioridade.py`.
