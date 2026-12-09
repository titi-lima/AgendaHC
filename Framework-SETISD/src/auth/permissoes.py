from typing import Any, Callable, Dict, List, Optional

from fastapi import Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from ..models.usuario import UsuarioSistema
from ..resources.database import get_app_db_session
from .auth import auth_handler

GRUPO_ADMIN_AD = "GLO-SEC-HCPE-SETISD"

PERFIS: Dict[str, Dict[str, Any]] = {
    "ADMINISTRADOR": {
        "rotulo": "Administrador",
        "descricao": "Tudo, inclusive cadastrar usuários e perfis.",
        "permissoes": [
            "fila.ver", "fila.registrar", "painel.ver", "regras.ver", "regras.editar", "vagas.editar",
            "prioridade.editar", "usuarios.gerenciar",
        ],
    },
    "GESTOR_CENTRAL": {
        "rotulo": "Gestão da Central",
        "descricao": "Edita regras, vagas, preparo e municípios, e vê o painel.",
        "permissoes": [
            "fila.ver", "fila.registrar", "painel.ver", "regras.ver", "regras.editar", "vagas.editar",
            "prioridade.editar",
        ],
    },
    "MARCADOR": {
        "rotulo": "Marcador",
        "descricao": "Trabalha a fila e registra os resultados. Não altera regras nem a lista de prioridade.",
        "permissoes": ["fila.ver", "fila.registrar", "painel.ver", "regras.ver"],
    },
    "AREA_SOLICITANTE": {
        "rotulo": "Área solicitante",
        "descricao": "Mantém a lista de prioridade da própria área e vê o painel.",
        "permissoes": ["painel.ver", "regras.ver", "prioridade.editar"],
    },
}

USUARIOS_INICIAIS = [
    ("admin", "Administrador do sistema", "ADMINISTRADOR", None),
    ("gestor", "Gestão da Central de Marcação", "GESTOR_CENTRAL", None),
    ("marcador", "Marcador da Central", "MARCADOR", None),
    ("nefrologia", "Área de Nefrologia", "AREA_SOLICITANTE", "Nefrologia"),
]


def descrever_usuario(registro: Optional[UsuarioSistema], payload: dict) -> Dict[str, Any]:
    if registro is None:
        perfil = "ADMINISTRADOR"
        nome = (payload.get("displayName") or [payload.get("username")])[0]
        area = None
    else:
        perfil, nome, area = registro.perfil, registro.nome, registro.area
    return {
        "username": payload.get("sub") or payload.get("username"),
        "nome": nome,
        "perfil": perfil,
        "perfil_rotulo": PERFIS[perfil]["rotulo"],
        "area": area,
        "permissoes": PERFIS[perfil]["permissoes"],
    }


async def buscar_acesso(db: AsyncSession, payload: dict) -> Dict[str, Any]:
    username = (payload.get("sub") or payload.get("username") or "").strip().lower()
    registro = (await db.execute(
        select(UsuarioSistema).where(func.lower(UsuarioSistema.username) == username)
    )).scalar_one_or_none()
    if registro is not None and registro.ativo and registro.perfil in PERFIS:
        return descrever_usuario(registro, payload)
    if registro is None and GRUPO_ADMIN_AD in (payload.get("groups") or []):
        return descrever_usuario(None, payload)
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Seu usuário não tem acesso ao AgendaHC. Peça o cadastro à gestão da Central.",
    )


async def usuario_atual(
    payload: dict = Depends(auth_handler.decode_token),
    db: AsyncSession = Depends(get_app_db_session),
) -> Dict[str, Any]:
    return await buscar_acesso(db, payload)


def exigir(permissao: str) -> Callable:
    async def verificar(usuario: Dict[str, Any] = Depends(usuario_atual)) -> Dict[str, Any]:
        if permissao not in usuario["permissoes"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"O perfil {usuario['perfil_rotulo']} não pode fazer esta ação.",
            )
        return usuario
    return verificar


def area_permitida(usuario: Dict[str, Any], area: Optional[str]) -> bool:
    if usuario["perfil"] != "AREA_SOLICITANTE":
        return True
    return bool(area) and (area or "").strip().lower() == (usuario.get("area") or "").strip().lower()


def matriz_de_perfis() -> List[Dict[str, Any]]:
    return [{"perfil": chave, **dados} for chave, dados in PERFIS.items()]


async def semear_usuarios(session: AsyncSession) -> None:
    if (await session.execute(select(func.count()).select_from(UsuarioSistema))).scalar_one() == 0:
        for username, nome, perfil, area in USUARIOS_INICIAIS:
            session.add(UsuarioSistema(
                username=username, nome=nome, perfil=perfil, area=area, ativo=True, criado_por="sistema",
            ))
        await session.commit()
