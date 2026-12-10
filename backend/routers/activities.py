from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models import Activity, Trip
from schemas import ActivityCreate, ActivityResponse

router = APIRouter(tags=["Activities"])


# Find a trip or return a 404 error
def get_existing_trip(trip_id, db):
    trip = db.get(Trip, trip_id)

    if trip is None:
        raise HTTPException(
            status_code=404,
            detail="Trip not found"
        )

    return trip


# Find an activity or return a 404 error
def get_existing_activity(activity_id, db):
    activity = db.get(Activity, activity_id)

    if activity is None:
        raise HTTPException(
            status_code=404,
            detail="Activity not found"
        )

    return activity


# Check that an activity occurs within the trip dates
def validate_activity_date(activity_date, trip):
    if not trip.start_date <= activity_date <= trip.end_date:
        raise HTTPException(
            status_code=422,
            detail="Activity date must be within the trip dates"
        )


# Create an itinerary activity
@router.post(
    "/trips/{trip_id}/activities",
    response_model=ActivityResponse,
    status_code=status.HTTP_201_CREATED
)
def create_activity(
    trip_id: int,
    activity: ActivityCreate,
    db: Session = Depends(get_db)
):
    trip = get_existing_trip(trip_id, db)
    validate_activity_date(activity.date, trip)

    new_activity = Activity(
        trip_id=trip_id,
        **activity.model_dump()
    )

    db.add(new_activity)
    db.commit()
    db.refresh(new_activity)

    return new_activity


# Retrieve activities belonging to a trip
@router.get(
    "/trips/{trip_id}/activities",
    response_model=list[ActivityResponse]
)
def list_activities(trip_id: int, db: Session = Depends(get_db)):
    get_existing_trip(trip_id, db)

    query = select(Activity).where(
        Activity.trip_id == trip_id
    ).order_by(Activity.date, Activity.time, Activity.id)

    return db.scalars(query).all()


# Update an existing activity
@router.put(
    "/activities/{activity_id}",
    response_model=ActivityResponse
)
def update_activity(
    activity_id: int,
    activity: ActivityCreate,
    db: Session = Depends(get_db)
):
    existing_activity = get_existing_activity(activity_id, db)
    trip = get_existing_trip(existing_activity.trip_id, db)

    validate_activity_date(activity.date, trip)

    existing_activity.title = activity.title
    existing_activity.date = activity.date
    existing_activity.time = activity.time
    existing_activity.description = activity.description

    db.commit()
    db.refresh(existing_activity)

    return existing_activity


# Delete an existing activity
@router.delete(
    "/activities/{activity_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_activity(
    activity_id: int,
    db: Session = Depends(get_db)
):
    activity = get_existing_activity(activity_id, db)

    db.delete(activity)
    db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)
