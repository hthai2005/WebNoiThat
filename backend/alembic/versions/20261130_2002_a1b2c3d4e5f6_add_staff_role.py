"""add staff role

Revision ID: a1b2c3d4e5f6
Revises: fc7a1c935442
Create Date: 2026-11-30 20:02:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a1b2c3d4e5f6'
down_revision: Union[str, None] = 'fc7a1c935442'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.alter_column(
        'users',
        'role',
        existing_type=sa.Enum('admin', 'customer', name='userrole'),
        type_=sa.Enum('admin', 'staff', 'customer', name='userrole'),
        existing_nullable=False,
    )


def downgrade() -> None:
    op.execute("UPDATE users SET role = 'customer' WHERE role = 'staff'")
    op.alter_column(
        'users',
        'role',
        existing_type=sa.Enum('admin', 'staff', 'customer', name='userrole'),
        type_=sa.Enum('admin', 'customer', name='userrole'),
        existing_nullable=False,
    )

