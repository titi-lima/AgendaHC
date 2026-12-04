import argparse
import csv
import hashlib
from datetime import date, datetime, timedelta
from pathlib import Path

ARQUIVO = Path(__file__).resolve().parents[2] / "data" / "solicitacoes_sinteticas.csv"

MUNICIPIOS = [
    ("Recife", 40),
    ("Jaboatão dos Guararapes", 9),
    ("Olinda", 7),
    ("Paulista", 5),
    ("Camaragibe", 3),
    ("Cabo de Santo Agostinho", 4),
    ("São Lourenço da Mata", 2),
    ("Igarassu", 2),
    ("Goiana", 2),
    ("Vitória de Santo Antão", 3),
    ("Carpina", 2),
    ("Gravatá", 2),
    ("Caruaru", 5),
    ("Limoeiro", 2),
    ("Palmares", 2),
    ("Garanhuns", 3),
    ("Arcoverde", 2),
    ("Serra Talhada", 2),
    ("Salgueiro", 1),
    ("Petrolina", 2),
]


def municipio_do_paciente(chave: str) -> str:
    total = sum(peso for _, peso in MUNICIPIOS)
    alvo = int(hashlib.sha256(chave.encode()).hexdigest(), 16) % total
    for nome, peso in MUNICIPIOS:
        if alvo < peso:
            return nome
        alvo -= peso
    return MUNICIPIOS[0][0]


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Distribui municípios por paciente e desloca as datas para que a solicitação mais recente caia no dia informado."
    )
    parser.add_argument("--ate", type=date.fromisoformat, default=date.today() - timedelta(days=1))
    args = parser.parse_args()

    with ARQUIVO.open(encoding="utf-8") as f:
        leitor = csv.DictReader(f)
        campos = leitor.fieldnames
        linhas = list(leitor)

    formato = "%Y-%m-%d %H:%M:%S"
    datas = [datetime.strptime(l["data_solicitao"], formato) for l in linhas]
    deslocamento = datetime.combine(args.ate, datetime.min.time()) - datetime.combine(max(datas).date(), datetime.min.time())
    for linha, data in zip(linhas, datas):
        linha["data_solicitao"] = (data + deslocamento).strftime(formato)
        linha["cidade"] = municipio_do_paciente(linha["prontuario"] or linha["codigo_solicitacao"])

    with ARQUIVO.open("w", encoding="utf-8", newline="") as f:
        escritor = csv.DictWriter(f, fieldnames=campos)
        escritor.writeheader()
        escritor.writerows(linhas)
    print(f"{len(linhas)} linhas, datas deslocadas {deslocamento.days} dias, mais recente em {args.ate.isoformat()}")


if __name__ == "__main__":
    main()
