from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy import select, or_
from sqlalchemy.orm import Session

from database import get_db
from models import Trip, Activity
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


# Update an existing trip
@router.put("/{trip_id}", response_model=TripResponse)
def update_trip(
    trip_id: int,
    trip: TripCreate,
    db: Session = Depends(get_db)
):
    existing_trip = db.get(Trip, trip_id)

    if existing_trip is None:
        raise HTTPException(
            status_code=404,
            detail="Trip not found"
        )

    # Prevent date changes that invalidate existing activities
    conflicting_activity = db.scalar(
        select(Activity.id).where(
            Activity.trip_id == trip_id,
            or_(
                Activity.date < trip.start_date,
                Activity.date > trip.end_date
            )
        ).limit(1)
    )

    if conflicting_activity is not None:
        raise HTTPException(
            status_code=409,
            detail="Trip dates conflict with existing activities"
        )

    existing_trip.name = trip.name
    existing_trip.destination = trip.destination
    existing_trip.start_date = trip.start_date
    existing_trip.end_date = trip.end_date
    existing_trip.budget_cents = int(trip.budget * 100)

    db.commit()
    db.refresh(existing_trip)

    return existing_trip


# Delete an existing trip
@router.delete(
    "/{trip_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_trip(trip_id: int, db: Session = Depends(get_db)):
    trip = db.get(Trip, trip_id)

    if trip is None:
        raise HTTPException(
            status_code=404,
            detail="Trip not found"
        )

    db.delete(trip)
    db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)
