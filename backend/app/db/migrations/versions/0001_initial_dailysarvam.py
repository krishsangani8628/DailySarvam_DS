"""Initial DailySarvam Neon PostgreSQL schema (Sections 9 and 24).

Revision ID: 0001_initial_dailysarvam
Revises: None
Create Date: 2026-12-27
"""

from alembic import op

import backend.app.db.models  # noqa: F401
from backend.app.db.session import Base

revision = "0001_initial_dailysarvam"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    bind = op.get_bind()
    Base.metadata.create_all(bind=bind)


def downgrade() -> None:
    bind = op.get_bind()
    Base.metadata.drop_all(bind=bind)

