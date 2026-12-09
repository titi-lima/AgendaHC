from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, DateTime, Integer, String

from ..resources.database import Base


def _agora():
    return datetime.now(timezone.utc)


class UsuarioSistema(Base):
    __tablename__ = "usuarios_sistema"

    id = Column(Integer, primary_key=True, autoincrement=True)
    username = Column(String, nullable=False, unique=True, index=True)
    nome = Column(String, nullable=False)
    email = Column(String, nullable=True)
    setor = Column(String, nullable=True)
    perfil = Column(String, nullable=False)
    area = Column(String, nullable=True)
    ativo = Column(Boolean, default=True, nullable=False)
    criado_por = Column(String, nullable=False)
    criado_em = Column(DateTime, default=_agora, nullable=False)
    atualizado_em = Column(DateTime, default=_agora, onupdate=_agora, nullable=False)
