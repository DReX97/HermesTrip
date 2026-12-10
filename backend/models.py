from datetime import date
from decimal import Decimal

from sqlalchemy import CheckConstraint, String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column

from database import Base

import datetime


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


# Store itinerary activities associated with a trip
class Activity(Base):
    __tablename__ = "activities"

    id: Mapped[int] = mapped_column(primary_key=True)
    trip_id: Mapped[int] = mapped_column(
        ForeignKey("trips.id", ondelete="CASCADE"),
        index=True
    )
    title: Mapped[str] = mapped_column(String(100))
    date: Mapped[datetime.date]
    time: Mapped[datetime.time | None]
    description: Mapped[str | None] = mapped_column(String(500))
