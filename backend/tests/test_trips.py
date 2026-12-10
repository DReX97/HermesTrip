import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from database import Base, create_sqlite_engine, get_db
from main import app
from models import Trip


# Use a separate temporary database for each test
@pytest.fixture
def trip_client(tmp_path):
    engine = create_sqlite_engine(tmp_path / "test.db")
    Base.metadata.create_all(engine)

    def override_get_db():
        with Session(engine) as db:
            yield db

    app.dependency_overrides[get_db] = override_get_db
    client = TestClient(app)

    try:
        yield client, engine
    finally:
        client.close()
        app.dependency_overrides.pop(get_db, None)
        engine.dispose()


# Provide sample trip data for testing
@pytest.fixture
def trip_data():
    return {
        "name": "Paris holiday",
        "destination": "Paris",
        "start_date": "2027-01-10",
        "end_date": "2027-01-15",
        "budget": "1000.25"
    }


# Check that a trip is created and saved in exact cents
def test_create_trip(trip_client, trip_data):
    client, engine = trip_client
    response = client.post("/trips", json=trip_data)

    assert response.status_code == 201

    trip = response.json()
    assert trip == {"id": trip["id"], **trip_data}

    with Session(engine) as db:
        assert db.get(Trip, trip["id"]).budget_cents == 100025


# Check that a new database has no trips
def test_empty_trip_list(trip_client):
    client, _ = trip_client
    response = client.get("/trips")

    assert response.status_code == 200
    assert response.json() == []


# Retrieve all saved trips
def test_list_trips(trip_client, trip_data):
    client, _ = trip_client
    first = client.post("/trips", json=trip_data).json()
    second = client.post("/trips", json=trip_data).json()

    response = client.get("/trips")

    assert response.status_code == 200
    assert response.json() == [first, second]


# Retrieve a single saved trip
def test_get_trip(trip_client, trip_data):
    client, _ = trip_client
    trip = client.post("/trips", json=trip_data).json()

    response = client.get(f"/trips/{trip['id']}")

    assert response.status_code == 200
    assert response.json() == trip


# Reject invalid budgets
@pytest.mark.parametrize("budget", ["0", "-1", "12.345", "NaN"])
def test_invalid_budget(trip_client, trip_data, budget):
    client, _ = trip_client
    trip_data["budget"] = budget

    response = client.post("/trips", json=trip_data)

    assert response.status_code == 422
    assert client.get("/trips").json() == []


# Reject a trip with reversed dates
def test_reversed_dates(trip_client, trip_data):
    client, _ = trip_client
    trip_data["end_date"] = "2027-01-09"

    response = client.post("/trips", json=trip_data)

    assert response.status_code == 422


# Reject empty or whitespace-only trip details
@pytest.mark.parametrize("field", ["name", "destination"])
def test_blank_text(trip_client, trip_data, field):
    client, _ = trip_client
    trip_data[field] = "   "

    response = client.post("/trips", json=trip_data)

    assert response.status_code == 422


# Return a clear error for a missing trip
def test_missing_trip(trip_client):
    client, _ = trip_client
    response = client.get("/trips/999")

    assert response.status_code == 404
    assert response.json() == {"detail": "Trip not found"}


# Check that a trip can be updated
def test_update_trip(trip_client, trip_data):
    client, engine = trip_client
    trip = client.post("/trips", json=trip_data).json()
    trip_id = trip["id"]

    trip_data["name"] = "Updated Paris holiday"
    trip_data["budget"] = "1500.50"

    response = client.put(f"/trips/{trip_id}", json=trip_data)

    assert response.status_code == 200
    assert response.json() == {"id": trip_id, **trip_data}

    with Session(engine) as db:
        assert db.get(Trip, trip_id).budget_cents == 150050


# Reject updates to a missing trip
def test_update_missing_trip(trip_client, trip_data):
    client, _ = trip_client

    response = client.put("/trips/999", json=trip_data)

    assert response.status_code == 404
    assert response.json() == {"detail": "Trip not found"}


# Reject invalid updates without changing the saved trip
@pytest.mark.parametrize("field, value", [
    ("budget", "-100"),
    ("end_date", "2027-01-09")
])
def test_invalid_trip_update(trip_client, trip_data, field, value):
    client, _ = trip_client
    trip = client.post("/trips", json=trip_data).json()
    trip_id = trip["id"]

    trip_data[field] = value

    response = client.put(f"/trips/{trip_id}", json=trip_data)

    assert response.status_code == 422
    assert client.get(f"/trips/{trip_id}").json() == trip


# Check that a trip is deleted from the database
def test_delete_trip(trip_client, trip_data):
    client, engine = trip_client
    trip = client.post("/trips", json=trip_data).json()
    trip_id = trip["id"]

    response = client.delete(f"/trips/{trip_id}")

    assert response.status_code == 204
    assert response.content == b""
    assert client.get(f"/trips/{trip_id}").status_code == 404
    assert client.get("/trips").json() == []

    with Session(engine) as db:
        assert db.get(Trip, trip_id) is None


# Reject deletion of a missing trip
def test_delete_missing_trip(trip_client):
    client, _ = trip_client

    response = client.delete("/trips/999")

    assert response.status_code == 404
    assert response.json() == {"detail": "Trip not found"}
