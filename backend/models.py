from datetime import date
from decimal import Decimal

from sqlalchemy import CheckConstraint, String
from sqlalchemy.orm import Mapped, mapped_column

from database import Base


# Store trip details and the budget in integer cents
class Trip(Base):
    __tablename__ = "trips"
    __table_args__ = (
        CheckConstraint("budget_cents > 0"),
        CheckConstraint("end_date >= start_date"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    destination: Mapped[str] = mapped_column(String(100))
    start_date: Mapped[date]
    end_date: Mapped[date]
    budget_cents: Mapped[int]

    @property
    def budget(self):
        return Decimal(self.budget_cents).scaleb(-2)
