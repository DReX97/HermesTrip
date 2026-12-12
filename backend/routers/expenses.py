from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models import Expense, Trip
from schemas import ExpenseCreate, ExpenseResponse

router = APIRouter(tags=["Expenses"])


# Find a trip or return a 404 error
def get_existing_trip(trip_id, db):
    trip = db.get(Trip, trip_id)

    if trip is None:
        raise HTTPException(
            status_code=404,
            detail="Trip not found"
        )

    return trip


# Find an expense or return a 404 error
def get_existing_expense(expense_id, db):
    expense = db.get(Expense, expense_id)

    if expense is None:
        raise HTTPException(
            status_code=404,
            detail="Expense not found"
        )

    return expense


# Create a new expense
@router.post(
    "/trips/{trip_id}/expenses",
    response_model=ExpenseResponse,
    status_code=status.HTTP_201_CREATED
)
def create_expense(
    trip_id: int,
    expense: ExpenseCreate,
    db: Session = Depends(get_db)
):
    get_existing_trip(trip_id, db)

    new_expense = Expense(
        trip_id=trip_id,
        description=expense.description,
        category=expense.category,
        amount_cents=int(expense.amount * 100),
        date=expense.date
    )

    db.add(new_expense)
    db.commit()
    db.refresh(new_expense)

    return new_expense


# Retrieve expenses belonging to a trip
@router.get(
    "/trips/{trip_id}/expenses",
    response_model=list[ExpenseResponse]
)
def list_expenses(trip_id: int, db: Session = Depends(get_db)):
    get_existing_trip(trip_id, db)

    query = select(Expense).where(
        Expense.trip_id == trip_id
    ).order_by(Expense.date, Expense.id)

    return db.scalars(query).all()


# Update an existing expense
@router.put(
    "/expenses/{expense_id}",
    response_model=ExpenseResponse
)
def update_expense(
    expense_id: int,
    expense: ExpenseCreate,
    db: Session = Depends(get_db)
):
    existing_expense = get_existing_expense(expense_id, db)

    existing_expense.description = expense.description
    existing_expense.category = expense.category
    existing_expense.amount_cents = int(expense.amount * 100)
    existing_expense.date = expense.date

    db.commit()
    db.refresh(existing_expense)

    return existing_expense


# Delete an existing expense
@router.delete(
    "/expenses/{expense_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_expense(
    expense_id: int,
    db: Session = Depends(get_db)
):
    expense = get_existing_expense(expense_id, db)

    db.delete(expense)
    db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)
