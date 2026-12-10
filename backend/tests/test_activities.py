import pytest
from sqlalchemy.orm import Session

from models import Activity


# Create a sample trip for activity tests
@pytest.fixture
def saved_trip(trip_client, trip_data):
    client, _ = trip_client
    response = client.post("/trips", json=trip_data)
    assert response.status_code == 201
    return response.json()


# Provide sample activity details
@pytest.fixture
def activity_data():
    return {
        "title": "Visit Eiffel Tower",
        "date": "2027-01-11",
        "time": "10:30:00",
        "description": "Visit the observation deck"
    }


# Check that an activity is saved against a trip
def test_create_activity(trip_client, saved_trip, activity_data):
    client, engine = trip_client
    trip_id = saved_trip["id"]

    response = client.post(
        f"/trips/{trip_id}/activities", json=activity_data
    )

    assert response.status_code == 201
    activity = response.json()
    assert activity["trip_id"] == trip_id
    assert activity["title"] == activity_data["title"]

    with Session(engine) as db:
        assert db.get(Activity, activity["id"]).trip_id == trip_id


# Retrieve only activities belonging to the selected trip
def test_list_activities(
    trip_client, saved_trip, trip_data, activity_data
):
    client, _ = trip_client
    trip_id = saved_trip["id"]
    url = f"/trips/{trip_id}/activities"

    assert client.get(url).json() == []

    activity = client.post(url, json=activity_data).json()
    other_trip = client.post("/trips", json=trip_data).json()

    client.post(
        f"/trips/{other_trip['id']}/activities",
        json=activity_data
    )

    response = client.get(url)
    assert response.status_code == 200
    assert response.json() == [activity]


# Reject activity creation for a missing trip
def test_create_activity_missing_trip(trip_client, activity_data):
    client, _ = trip_client

    response = client.post(
        "/trips/999/activities", json=activity_data
    )

    assert response.status_code == 404
    assert response.json() == {"detail": "Trip not found"}


# Reject listing activities for a missing trip
def test_list_activities_missing_trip(trip_client):
    client, _ = trip_client
    response = client.get("/trips/999/activities")

    assert response.status_code == 404
    assert response.json() == {"detail": "Trip not found"}


# Reject activities outside the trip dates
@pytest.mark.parametrize("date", ["2027-01-09", "2027-01-16"])
def test_invalid_activity_date(
    trip_client, saved_trip, activity_data, date
):
    client, _ = trip_client
    activity_data["date"] = date

    response = client.post(
        f"/trips/{saved_trip['id']}/activities",
        json=activity_data
    )

    assert response.status_code == 422


# Reject blank activity titles
def test_blank_activity_title(
    trip_client, saved_trip, activity_data
):
    client, _ = trip_client
    activity_data["title"] = "   "

    response = client.post(
        f"/trips/{saved_trip['id']}/activities",
        json=activity_data
    )

    assert response.status_code == 422


# Check that an activity can be updated
def test_update_activity(trip_client, saved_trip, activity_data):
    client, _ = trip_client
    url = f"/trips/{saved_trip['id']}/activities"
    activity = client.post(url, json=activity_data).json()

    activity_data["title"] = "Visit Louvre Museum"

    response = client.put(
        f"/activities/{activity['id']}", json=activity_data
    )

    assert response.status_code == 200
    assert response.json()["title"] == "Visit Louvre Museum"
    assert client.get(url).json() == [response.json()]


# Reject invalid updates without changing the saved activity
def test_invalid_activity_update(
    trip_client, saved_trip, activity_data
):
    client, _ = trip_client
    url = f"/trips/{saved_trip['id']}/activities"
    activity = client.post(url, json=activity_data).json()

    activity_data["date"] = "2027-02-01"

    response = client.put(
        f"/activities/{activity['id']}", json=activity_data
    )

    assert response.status_code == 422
    assert client.get(url).json() == [activity]


# Reject updates to a missing activity
def test_update_missing_activity(trip_client, activity_data):
    client, _ = trip_client

    response = client.put("/activities/999", json=activity_data)

    assert response.status_code == 404
    assert response.json() == {"detail": "Activity not found"}


# Check that an activity can be deleted
def test_delete_activity(trip_client, saved_trip, activity_data):
    client, _ = trip_client
    url = f"/trips/{saved_trip['id']}/activities"
    activity = client.post(url, json=activity_data).json()

    response = client.delete(f"/activities/{activity['id']}")

    assert response.status_code == 204
    assert response.content == b""
    assert client.get(url).json() == []


# Reject deletion of a missing activity
def test_delete_missing_activity(trip_client):
    client, _ = trip_client
    response = client.delete("/activities/999")

    assert response.status_code == 404
    assert response.json() == {"detail": "Activity not found"}


# Delete associated activities when their trip is deleted
def test_cascade_delete_activities(
    trip_client, saved_trip, activity_data
):
    client, engine = trip_client
    trip_id = saved_trip["id"]

    activity = client.post(
        f"/trips/{trip_id}/activities", json=activity_data
    ).json()

    assert client.delete(f"/trips/{trip_id}").status_code == 204

    with Session(engine) as db:
        assert db.get(Activity, activity["id"]) is None


# Prevent trip date changes that invalidate activities
def test_trip_date_conflict(
    trip_client, saved_trip, trip_data, activity_data
):
    client, _ = trip_client
    trip_id = saved_trip["id"]

    response = client.post(
        f"/trips/{trip_id}/activities", json=activity_data
    )
    assert response.status_code == 201

    trip_data["start_date"] = "2027-01-12"

    response = client.put(f"/trips/{trip_id}", json=trip_data)

    assert response.status_code == 409
    assert client.get(f"/trips/{trip_id}").json() == saved_trip
