import datetime
from datetime import date
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


# Validate incoming trip details
class TripCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=100)
    destination: str = Field(min_length=1, max_length=100)
    start_date: date
    end_date: date
    budget: Decimal = Field(
        gt=0, max_digits=12, decimal_places=2
    )

    # Check that the trip dates are valid
    @model_validator(mode="after")
    def validate_dates(self):
        if self.end_date < self.start_date:
            raise ValueError("End date cannot be before start date")
        return self


# Define the trip response returned by the API
class TripResponse(TripCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int


# Validate incoming activity details
class ActivityCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    title: str = Field(min_length=1, max_length=100)
    date: datetime.date
    time: datetime.time | None = None
    description: str | None = Field(default=None, max_length=500)


# Define the activity response returned by the API
class ActivityResponse(ActivityCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
    trip_id: int


# Validate incoming expense details
class ExpenseCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    description: str = Field(min_length=1, max_length=200)
    category: Literal[
        "Transport",
        "Accommodation",
        "Food",
        "Activities",
        "Shopping",
        "Other"
    ]
    amount: Decimal = Field(
        ge=0, max_digits=12, decimal_places=2
    )
    date: datetime.date


# Define the expense response returned by the API
class ExpenseResponse(ExpenseCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
    trip_id: int


# Define the budget analysis response
class BudgetResponse(BaseModel):
    budget: Decimal
    total_expenses: Decimal
    remaining_budget: Decimal
    utilisation: Decimal
    status: Literal[
        "normal",
        "warning",
        "limit_reached",
        "over_budget"
    ]
    category_breakdown: dict[str, Decimal]
