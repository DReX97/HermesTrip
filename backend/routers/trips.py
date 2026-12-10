from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models import Trip
from schemas import TripCreate, TripResponse

router = APIRouter(prefix="/trips", tags=["Trips"])


# Create and save a new trip
@router.post(
    "",
    response_model=TripResponse,
    status_code=status.HTTP_201_CREATED
)
def create_trip(trip: TripCreate, db: Session = Depends(get_db)):
    new_trip = Trip(
        name=trip.name,
        destination=trip.destination,
        start_date=trip.start_date,
        end_date=trip.end_date,
        budget_cents=int(trip.budget * 100)
    )

    db.add(new_trip)
    db.commit()
    db.refresh(new_trip)

    return new_trip


# Retrieve all trips
@router.get("", response_model=list[TripResponse])
def list_trips(db: Session = Depends(get_db)):
    return db.scalars(select(Trip).order_by(Trip.id)).all()


# Retrieve a specific trip by ID
@router.get("/{trip_id}", response_model=TripResponse)
def get_trip(trip_id: int, db: Session = Depends(get_db)):
    trip = db.get(Trip, trip_id)

    if trip is None:
        raise HTTPException(
            status_code=404,
            detail="Trip not found"
        )

    return trip
