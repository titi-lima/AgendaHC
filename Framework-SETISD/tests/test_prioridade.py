from datetime import date, datetime, timedelta

from src.controllers.fila_controller import (
    CRITERIOS_PADRAO,
    consolidar_tratamentos,
    extrair_prontuarios,
    montar_painel,
    ranquear_fila,
)
from src.routers.fila import _contem

HOJE = date(2026, 11, 6)
REGRAS = {"*": {"unidade": "*", "criterios": CRITERIOS_PADRAO, "espera_limite_dias": 60, "versao": 1}}


def item(prontuario, solicitacao, data, exame="USG AXILA", codigo="USAX", unidade="UDI: ULTRASSONOGRAFIA"):
    return {
        "prontuario": prontuario, "nome": f"PACIENTE {prontuario}", "codigo_solicitacao": solicitacao,
        "data_solicitacao": f"{data}T08:00:00", "unidade": unidade, "codigo_exame": codigo,
        "nome_exame": exame, "solicitante": "",
    }


def ordem(resultado):
    return [g["prontuario"] for g in resultado["grupos"]]


def test_lista_de_prioridade_vem_antes_da_espera():
    itens = [item("1", "10", "2026-08-01"), item("2", "20", "2026-10-30")]
    prioritarios = [{"prontuario": "2", "area": "Nefrologia", "motivo": "Hemodiálise", "unidade": None}]
    r = ranquear_fila(itens, {}, prioritarios, REGRAS, [], HOJE)
    assert ordem(r) == ["2", "1"]
    assert r["grupos"][0]["motivo"]["tipo"] == "LISTA"
    assert r["grupos"][1]["motivo"]["tipo"] == "ESPERA"


def test_sem_criterio_atendido_vale_ordem_de_chegada():
    itens = [item("1", "10", "2026-10-20"), item("2", "20", "2026-10-10")]
    r = ranquear_fila(itens, {}, [], REGRAS, [], HOJE)
    assert ordem(r) == ["2", "1"]
    assert all(g["motivo"]["tipo"] == "CHEGADA" for g in r["grupos"])


def test_agendado_sai_da_fila_e_em_contato_permanece():
    itens = [item("1", "10", "2026-08-01"), item("2", "20", "2026-08-02")]
    status = {("10", "USAX"): {"status": "AGENDADO"}, ("20", "USAX"): {"status": "EM_CONTATO"}}
    r = ranquear_fila(itens, status, [], REGRAS, [], HOJE)
    assert ordem(r) == ["2"]
    assert r["grupos"][0]["itens"][0]["status"] == "EM_CONTATO"


def test_paciente_agrupa_exames_e_detecta_combinacao():
    itens = [
        item("1", "10", "2026-09-01", "BIÓPSIA ORIENTADA POR ECOGRAFIA - MAMA", "USBI4"),
        item("1", "11", "2026-09-01", "ANATOMOPATOLÓGICO - MAMA", "MBIOP"),
    ]
    combinacoes = [{"exame_a": "BIÓPSIA ORIENTADA POR ECOGRAFIA - MAMA", "exame_b": "ANATOMOPATOLÓGICO - MAMA",
                    "tipo": "ORDEM", "orientacao": "Biópsia primeiro."}]
    r = ranquear_fila(itens, {}, [], REGRAS, combinacoes, HOJE)
    assert r["resumo"]["pacientes"] == 1
    assert len(r["grupos"][0]["itens"]) == 2
    assert r["grupos"][0]["alertas"][0]["tipo"] == "ORDEM"


def test_mesma_entrada_gera_mesma_ordem():
    itens = [item(str(n), str(100 + n), f"2026-09-{1 + n % 20:02d}") for n in range(30)]
    assert ordem(ranquear_fila(itens, {}, [], REGRAS, [], HOJE)) == ordem(ranquear_fila(list(reversed(itens)), {}, [], REGRAS, [], HOJE))


def test_filtro_por_unidade_mantem_outros_exames_visiveis():
    itens = [
        item("1", "10", "2026-09-01"),
        item("1", "11", "2026-09-01", "DENSITOMETRIA ÓSSEA", "RXDOS", "UDI: DENSITOMETRIA ÓSSEA"),
    ]
    r = ranquear_fila(itens, {}, [], REGRAS, [], HOJE, unidade="UDI: DENSITOMETRIA ÓSSEA")
    grupo = r["grupos"][0]
    assert [i["na_unidade"] for i in grupo["itens"]] == [True, False]
    assert r["resumo"]["exames"] == 1


def test_api_fila_exige_autenticacao(client):
    assert client.get("/api/fila").status_code == 401


def test_api_fila_retorna_grupos(client):
    token = client.post("/api/login", data={"username": "admin", "password": "admin"}).json()["access_token"]
    resposta = client.get("/api/fila", headers={"Authorization": f"Bearer {token}"})
    assert resposta.status_code == 200
    corpo = resposta.json()
    assert corpo["resumo"]["pacientes"] == len(corpo["grupos"])
    assert all(g["motivo"]["rotulo"] for g in corpo["grupos"])


def test_espera_igual_ao_limite_nao_conta_como_acima():
    itens = [item("1", "10", "2026-09-07"), item("2", "20", "2026-09-06")]
    r = ranquear_fila(itens, {}, [], REGRAS, [], HOJE)
    motivos = {g["prontuario"]: g["motivo"]["tipo"] for g in r["grupos"]}
    assert motivos == {"1": "CHEGADA", "2": "ESPERA"}


def test_itens_repetidos_viram_um_com_quantidade():
    itens = [item("1", "10", "2026-09-01"), item("1", "10", "2026-09-01")]
    r = ranquear_fila(itens, {}, [], REGRAS, [], HOJE)
    assert len(r["grupos"][0]["itens"]) == 1
    assert r["grupos"][0]["itens"][0]["quantidade"] == 2


AGORA = datetime(2026, 11, 6, 15, 0, 0)


def tratamento(solicitacao, status, horas_atras, codigo="USAX", desfaz=False):
    return {
        "codigo_solicitacao": solicitacao, "codigo_exame": codigo, "status": status,
        "criado_em": (AGORA - timedelta(hours=horas_atras)).isoformat(), "desfaz": desfaz,
    }


def test_exemplo_finalizado_cai_sempre_no_dia_de_hoje():
    from datetime import timezone
    from src.controllers.fila_controller import momento_de_hoje
    agora = datetime.now().astimezone().replace(hour=0, minute=20).astimezone(timezone.utc)
    for horas in (1, 2, 3):
        momento = momento_de_hoje(agora, horas)
        assert momento.astimezone().date() == agora.astimezone().date()
        assert momento <= agora


def test_desfazer_volta_ao_estado_anterior_e_nao_conta_tentativa():
    status = consolidar_tratamentos([
        tratamento("10", "EM_CONTATO", 30),
        tratamento("10", "SEM_CONTATO", 5),
        tratamento("10", "PENDENTE", 1, desfaz=True),
    ])
    assert status[("10", "USAX")]["status"] == "EM_CONTATO"
    assert status[("10", "USAX")]["tentativas"] == 1


def test_abas_separam_em_contato_com_prazo_de_24h_e_mantem_posicao():
    itens = [item("1", "10", "2026-08-01"), item("2", "20", "2026-08-02"), item("3", "30", "2026-08-03")]
    status = consolidar_tratamentos([tratamento("10", "EM_CONTATO", 25), tratamento("30", "SEM_CONTATO", 2)])
    r = ranquear_fila(itens, status, [], REGRAS, [], HOJE, aba="em_contato", agora=AGORA)
    assert ordem(r) == ["1"]
    assert r["grupos"][0]["posicao"] == 1
    assert r["grupos"][0]["contato"]["prazo_vencido"] is True
    assert r["resumo"]["abas"] == {"a_chamar": 1, "em_contato": 1, "sem_contato": 1, "finalizados": 0, "prazo_vencido": 1}
    a_chamar = ranquear_fila(itens, status, [], REGRAS, [], HOJE, aba="a_chamar", agora=AGORA)
    assert [(g["prontuario"], g["posicao"]) for g in a_chamar["grupos"]] == [("2", 2)]


def test_contato_mais_antigo_define_o_prazo_vencido_do_paciente():
    itens = [item("1", "10", "2026-08-01"), item("1", "11", "2026-08-01", "MAMOGRAFIA BILATERAL", "RXMM1")]
    status = consolidar_tratamentos([tratamento("10", "EM_CONTATO", 30), tratamento("11", "EM_CONTATO", 2, codigo="RXMM1")])
    r = ranquear_fila(itens, status, [], REGRAS, [], HOJE, agora=AGORA)
    assert r["grupos"][0]["contato"]["horas"] == 30
    assert r["resumo"]["abas"]["prazo_vencido"] == 1


def test_paciente_com_um_exame_em_contato_fica_na_aba_em_contato():
    itens = [item("1", "10", "2026-08-01"), item("1", "11", "2026-08-01", "MAMOGRAFIA BILATERAL", "RXMM1")]
    status = consolidar_tratamentos([tratamento("10", "EM_CONTATO", 1)])
    r = ranquear_fila(itens, status, [], REGRAS, [], HOJE, agora=AGORA)
    assert r["grupos"][0]["aba"] == "em_contato"


def test_filtro_por_exame_usa_regra_propria_do_exame():
    regras = {**REGRAS, "EXAME:USAX": {"unidade": "EXAME:USAX", "criterios": ["ORDEM_CHEGADA"], "espera_limite_dias": 30, "versao": 1}}
    itens = [item("1", "10", "2026-10-30"), item("2", "20", "2026-08-01", "MAMOGRAFIA BILATERAL", "RXMM1")]
    prioritarios = [{"prontuario": "1", "area": "Oncologia", "motivo": "Suspeita", "unidade": None}]
    r = ranquear_fila(itens, {}, prioritarios, regras, [], HOJE, exame="USAX")
    assert r["regra"]["unidade"] == "EXAME:USAX"
    assert ordem(r) == ["1"]
    assert r["grupos"][0]["motivo"]["tipo"] == "CHEGADA"
    assert {e["codigo"] for e in r["exames_unidade"]} == {"USAX", "RXMM1"}


def test_mesmo_exame_em_duas_solicitacoes_gera_alerta_de_duplicidade():
    itens = [item("1", "10", "2026-09-01"), item("1", "11", "2026-09-02")]
    r = ranquear_fila(itens, {}, [], REGRAS, [], HOJE)
    alertas = r["grupos"][0]["alertas"]
    assert [a["tipo"] for a in alertas] == ["DUPLICIDADE"]
    assert alertas[0]["solicitacoes"] == ["10", "11"]
    assert r["resumo"]["com_alerta"] == 1


def test_busca_encontra_numero_da_solicitacao():
    grupo = {"nome": "PACIENTE", "prontuario": "123", "itens": [{"codigo_solicitacao": "9000011"}]}
    assert _contem(grupo, "9000011")
    assert not _contem(grupo, "777")


def test_lista_colada_de_prontuarios_separa_validos_e_invalidos():
    validos, invalidos = extrair_prontuarios("12345678, 23456789\n12345678; abc 12")
    assert validos == ["12345678", "23456789"]
    assert invalidos == ["abc", "12"]


def test_painel_compara_espera_da_lista_com_os_demais():
    itens = [item("1", "10", "2026-10-30"), item("2", "20", "2026-08-01")]
    prioritarios = [{"prontuario": "1", "area": "Nefrologia", "motivo": "Hemodiálise", "unidade": None}]
    p = montar_painel(itens, {}, REGRAS, HOJE, prioritarios, agora=AGORA)
    assert p["prioridade"]["lista"] == {"pacientes": 1, "exames": 1, "espera_mediana": 7}
    assert p["prioridade"]["demais"]["espera_mediana"] == 97


def test_api_novos_endpoints_respondem(client):
    token = client.post("/api/login", data={"username": "admin", "password": "admin"}).json()["access_token"]
    h = {"Authorization": f"Bearer {token}"}
    fila_resp = client.get("/api/fila?aba=a_chamar", headers=h).json()
    assert set(fila_resp["resumo"]["abas"]) >= {"a_chamar", "em_contato", "sem_contato", "finalizados"}
    assert client.get("/api/fila?aba=invalida", headers=h).status_code == 400
    assert client.get("/api/regras/auditoria", headers=h).status_code == 200
    assert "prioridade" in client.get("/api/painel", headers=h).json()


def test_criterio_de_municipio_so_vale_quando_ativado():
    itens = [
        {**item("1", "10", "2026-10-01"), "municipio": "Recife"},
        {**item("2", "20", "2026-10-20"), "municipio": "Petrolina"},
    ]
    tabela = {"recife": {"municipio": "Recife", "antecedencia_dias": 1}, "petrolina": {"municipio": "Petrolina", "antecedencia_dias": 7}}
    padrao = ranquear_fila(itens, {}, [], REGRAS, [], HOJE, municipios=tabela)
    assert ordem(padrao) == ["1", "2"]
    assert padrao["grupos"][1]["antecedencia_dias"] == 7
    regras = {"*": {**REGRAS["*"], "criterios": ["ANTECEDENCIA_MUNICIPIO", "ORDEM_CHEGADA"]}}
    r = ranquear_fila(itens, {}, [], regras, [], HOJE, municipios=tabela)
    assert ordem(r) == ["2", "1"]
    assert r["grupos"][0]["motivo"]["tipo"] == "MUNICIPIO"


def test_municipio_fora_da_tabela_usa_antecedencia_padrao_e_ignora_acentos():
    from src.controllers.fila_controller import ANTECEDENCIA_PADRAO_DIAS, antecedencia_do_municipio
    tabela = {"sao lourenco da mata": {"municipio": "São Lourenço da Mata", "antecedencia_dias": 1}}
    assert antecedencia_do_municipio("SAO LOURENÇO  DA MATA", tabela) == 1
    assert antecedencia_do_municipio("Exu", tabela) == ANTECEDENCIA_PADRAO_DIAS
    assert antecedencia_do_municipio("", tabela) is None


def test_telefone_generico_do_extrato_nao_conta_como_valido():
    from src.controllers.fila_controller import telefone_valido
    assert not telefone_valido("81999999999")
    assert not telefone_valido("81900000000")
    assert telefone_valido("81 98765-4321")


def test_painel_separa_agendados_e_filtra_periodo():
    itens = [item("1", "10", "2026-09-01"), item("2", "20", "2026-10-20"), item("3", "30", "2026-11-01")]
    status = {
        ("10", "USAX"): {"status": "AGENDADO", "data_agendada": "2026-09-21"},
        ("20", "USAX"): {"status": "CANCELADO"},
    }
    p = montar_painel(itens, status, REGRAS, HOJE, agora=AGORA)
    assert (p["totais"]["agendados"], p["totais"]["cancelados"], p["totais"]["pendentes"]) == (1, 1, 1)
    assert p["totais"]["dias_ate_data_marcada"] == 20
    periodo = montar_painel(itens, status, REGRAS, HOJE, agora=AGORA, de=date(2026, 10, 1), ate=date(2026, 10, 31))
    assert (periodo["totais"]["agendados"], periodo["totais"]["cancelados"], periodo["totais"]["pendentes"]) == (0, 1, 0)
    assert periodo["periodo"] == {"de": "2026-10-01", "ate": "2026-10-31"}


def _entrar(client, usuario):
    resposta = client.post("/api/login", data={"username": usuario, "password": usuario})
    assert resposta.status_code == 200, resposta.text
    return {"Authorization": f"Bearer {resposta.json()['access_token']}"}


ROTAS_PROTEGIDAS = [
    ("get", "/api/fila", None, "fila.ver"),
    ("post", "/api/fila/tratamentos", {"codigo_solicitacao": "x", "codigo_exame": "y", "status": "EM_CONTATO"}, "fila.registrar"),
    ("get", "/api/painel", None, "painel.ver"),
    ("get", "/api/regras", None, "regras.ver"),
    ("put", "/api/regras", {"unidade": "*", "criterios": ["ORDEM_CHEGADA"], "espera_limite_dias": 60}, "regras.editar"),
    ("put", "/api/vagas", {"codigo_exame": "USAX", "vagas": None}, "vagas.editar"),
    ("put", "/api/preparos", {"codigo_exame": "ZZZ", "texto": ""}, "regras.editar"),
    ("post", "/api/regras/prioritarios", {"prontuario": "1", "area": "Oncologia", "motivo": "x"}, "prioridade.editar"),
    ("get", "/api/usuarios", None, "usuarios.gerenciar"),
]


def test_matriz_de_perfis_bloqueia_o_que_o_perfil_nao_pode(client):
    from src.auth.permissoes import PERFIS
    contas = {"admin": "ADMINISTRADOR", "gestor": "GESTOR_CENTRAL", "marcador": "MARCADOR", "nefrologia": "AREA_SOLICITANTE"}
    for conta, perfil in contas.items():
        cabecalho = _entrar(client, conta)
        for metodo, rota, corpo, permissao in ROTAS_PROTEGIDAS:
            if permissao in PERFIS[perfil]["permissoes"]:
                continue
            resposta = getattr(client, metodo)(rota, headers=cabecalho, **({"json": corpo} if corpo else {}))
            assert resposta.status_code == 403, (conta, rota, resposta.status_code)


def test_area_solicitante_so_mexe_na_propria_lista(client):
    cabecalho = _entrar(client, "nefrologia")
    outra = client.post("/api/regras/prioritarios", headers=cabecalho, json={"prontuario": "123456", "area": "Oncologia", "motivo": "x"})
    assert outra.status_code == 403
    me = client.get("/api/users/me", headers=cabecalho).json()
    assert me["perfil"] == "AREA_SOLICITANTE" and me["area"] == "Nefrologia"


def test_marcador_registra_resultado(client):
    cabecalho = _entrar(client, "marcador")
    grupo = client.get("/api/fila", headers=cabecalho).json()["grupos"][0]
    item = grupo["itens"][0]
    corpo = {"codigo_solicitacao": item["codigo_solicitacao"], "codigo_exame": item["codigo_exame"], "status": "EM_CONTATO"}
    assert client.post("/api/fila/tratamentos", headers=cabecalho, json=corpo).status_code == 201
    assert client.post("/api/fila/tratamentos/desfazer", headers=cabecalho, json={"itens": [corpo]}).status_code == 200


def test_admin_nao_tira_o_proprio_acesso(client):
    cabecalho = _entrar(client, "admin")
    usuarios = client.get("/api/usuarios", headers=cabecalho).json()["usuarios"]
    admin = next(u for u in usuarios if u["username"] == "admin")
    resposta = client.put(f"/api/usuarios/{admin['id']}", headers=cabecalho, json={"perfil": "MARCADOR"})
    assert resposta.status_code == 400
