"""Cria a tabela de reservas."""

import sqlalchemy as sa

from alembic import op

revision = "e371620a6937"
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "reservas",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("numero_armario", sa.Integer(), nullable=False),
        sa.Column("nome", sa.String(length=100), nullable=False),
        sa.Column("matricula", sa.Integer(), nullable=False),
        sa.Column("descricao", sa.String(length=200), nullable=False),
        sa.Column(
            "criada_em",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("matricula"),
        sa.UniqueConstraint("numero_armario"),
    )


def downgrade():
    op.drop_table("reservas")
