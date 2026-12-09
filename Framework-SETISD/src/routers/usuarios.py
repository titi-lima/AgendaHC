from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth.auth import auth_handler
from ..auth.permissoes import PERFIS, exigir, matriz_de_perfis
from ..helpers.audit_helper import registrar_auditoria
from ..models.usuario import UsuarioSistema
from ..resources.database import get_app_db_session

router = APIRouter(
    prefix="/api/usuarios",
    tags=["Usuários e perfis"],
    dependencies=[Depends(auth_handler.decode_token)],
)


class NovoUsuario(BaseModel):
    username: str = Field(min_length=2, max_length=80)
    perfil: str
    area: Optional[str] = None


class AlterarUsuario(BaseModel):
    perfil: Optional[str] = None
    area: Optional[str] = None
    ativo: Optional[bool] = None


def _dados(u: UsuarioSistema) -> dict:
    return {
        "id": u.id, "username": u.username, "nome": u.nome, "email": u.email, "setor": u.setor,
        "perfil": u.perfil, "area": u.area, "ativo": u.ativo, "criado_por": u.criado_por,
        "criado_em": u.criado_em.replace(tzinfo=None).isoformat() if u.criado_em else None,
    }


def _validar_perfil(perfil: str, area: Optional[str]) -> None:
    if perfil not in PERFIS:
        raise HTTPException(status_code=400, detail=f"Perfil inválido: {perfil}")
    if perfil == "AREA_SOLICITANTE" and not (area or "").strip():
        raise HTTPException(status_code=400, detail="Informe a área do usuário (por exemplo, Nefrologia).")


def _ip(request: Request) -> Optional[str]:
    return request.client.host if request.client else None


@router.get("")
async def listar_usuarios(
    _: dict = Depends(exigir("usuarios.gerenciar")),
    db: AsyncSession = Depends(get_app_db_session),
):
    usuarios = (await db.execute(select(UsuarioSistema).order_by(UsuarioSistema.nome))).scalars().all()
    return {"usuarios": [_dados(u) for u in usuarios], "perfis": matriz_de_perfis()}


@router.post("", status_code=201)
async def incluir_usuario(
    corpo: NovoUsuario,
    request: Request,
    usuario: dict = Depends(exigir("usuarios.gerenciar")),
    db: AsyncSession = Depends(get_app_db_session),
):
    username = corpo.username.strip().lower()
    _validar_perfil(corpo.perfil, corpo.area)
    existente = (await db.execute(
        select(UsuarioSistema).where(func.lower(UsuarioSistema.username) == username)
    )).scalar_one_or_none()
    if existente:
        raise HTTPException(status_code=409, detail="Este usuário já está cadastrado.")
    ad = auth_handler.search_ad_user(username)
    if not ad.get("exists"):
        raise HTTPException(status_code=404, detail="Usuário não encontrado no AD.")
    novo = UsuarioSistema(
        username=username, nome=ad.get("displayName") or username, email=ad.get("email"), setor=ad.get("department"),
        perfil=corpo.perfil, area=(corpo.area or "").strip() or None if corpo.perfil == "AREA_SOLICITANTE" else None,
        ativo=True, criado_por=usuario["username"],
    )
    db.add(novo)
    await db.commit()
    await registrar_auditoria(
        db=db, usuario=usuario["username"], categoria="SEGURANCA", acao="CADASTRAR_USUARIO",
        recurso=f"usuario:{username}", dados_novos={"perfil": novo.perfil, "area": novo.area}, ip_origem=_ip(request),
    )
    return _dados(novo)


@router.put("/{usuario_id}")
async def alterar_usuario(
    usuario_id: int,
    corpo: AlterarUsuario,
    request: Request,
    usuario: dict = Depends(exigir("usuarios.gerenciar")),
    db: AsyncSession = Depends(get_app_db_session),
):
    registro = await db.get(UsuarioSistema, usuario_id)
    if registro is None:
        raise HTTPException(status_code=404, detail="Usuário não encontrado.")
    perfil = corpo.perfil or registro.perfil
    area = corpo.area if corpo.area is not None else registro.area
    ativo = registro.ativo if corpo.ativo is None else corpo.ativo
    _validar_perfil(perfil, area)
    deixa_de_ser_admin = registro.perfil == "ADMINISTRADOR" and registro.ativo and (perfil != "ADMINISTRADOR" or not ativo)
    if deixa_de_ser_admin and registro.username.lower() == (usuario["username"] or "").lower():
        raise HTTPException(status_code=400, detail="Você não pode tirar o seu próprio acesso de administrador.")
    if deixa_de_ser_admin:
        outros = (await db.execute(
            select(func.count()).select_from(UsuarioSistema).where(
                UsuarioSistema.perfil == "ADMINISTRADOR", UsuarioSistema.ativo.is_(True), UsuarioSistema.id != registro.id,
            )
        )).scalar_one()
        if outros == 0:
            raise HTTPException(status_code=400, detail="O sistema precisa de pelo menos um administrador ativo.")
    anterior = {"perfil": registro.perfil, "area": registro.area, "ativo": registro.ativo}
    registro.perfil = perfil
    registro.area = (area or "").strip() or None if perfil == "AREA_SOLICITANTE" else None
    registro.ativo = ativo
    await db.commit()
    await registrar_auditoria(
        db=db, usuario=usuario["username"], categoria="SEGURANCA", acao="ALTERAR_USUARIO",
        recurso=f"usuario:{registro.username}", dados_anteriores=anterior,
        dados_novos={"perfil": registro.perfil, "area": registro.area, "ativo": registro.ativo}, ip_origem=_ip(request),
    )
    return _dados(registro)
