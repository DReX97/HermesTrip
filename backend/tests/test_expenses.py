import pytest
from sqlalchemy.orm import Session

from models import Expense


# Create a sample trip for expense tests
@pytest.fixture
def expense_trip(trip_client, trip_data):
    client, _ = trip_client
    response = client.post("/trips", json=trip_data)

    assert response.status_code == 201
    return response.json()


# Provide sample expense details
@pytest.fixture
def expense_data():
    return {
        "description": "Hotel booking",
        "category": "Accommodation",
        "amount": "250.75",
        "date": "2027-01-10"
    }


# Check that an expense is saved in exact cents
def test_create_expense(trip_client, expense_trip, expense_data):
    client, engine = trip_client
    trip_id = expense_trip["id"]

    response = client.post(
        f"/trips/{trip_id}/expenses",
        json=expense_data
    )

    assert response.status_code == 201

    expense = response.json()
    assert expense["amount"] == "250.75"
    assert expense["trip_id"] == trip_id

    with Session(engine) as db:
        saved = db.get(Expense, expense["id"])
        assert saved.amount_cents == 25075


# Retrieve only expenses belonging to the selected trip
def test_list_expenses(
    trip_client, expense_trip, trip_data, expense_data
):
    client, _ = trip_client
    url = f"/trips/{expense_trip['id']}/expenses"

    assert client.get(url).json() == []

    expense = client.post(url, json=expense_data).json()
    other_trip = client.post("/trips", json=trip_data).json()

    client.post(
        f"/trips/{other_trip['id']}/expenses",
        json=expense_data
    )

    response = client.get(url)

    assert response.status_code == 200
    assert response.json() == [expense]


# Reject expense creation for a missing trip
def test_create_expense_missing_trip(trip_client, expense_data):
    client, _ = trip_client

    response = client.post(
        "/trips/999/expenses", json=expense_data
    )

    assert response.status_code == 404
    assert response.json() == {"detail": "Trip not found"}


# Reject listing expenses for a missing trip
def test_list_expenses_missing_trip(trip_client):
    client, _ = trip_client
    response = client.get("/trips/999/expenses")

    assert response.status_code == 404
    assert response.json() == {"detail": "Trip not found"}


# Reject invalid expense amounts
@pytest.mark.parametrize("amount", ["-10", "12.345", "NaN"])
def test_invalid_expense_amount(
    trip_client, expense_trip, expense_data, amount
):
    client, _ = trip_client
    expense_data["amount"] = amount
    url = f"/trips/{expense_trip['id']}/expenses"

    response = client.post(url, json=expense_data)

    assert response.status_code == 422
    assert client.get(url).json() == []


# Allow zero-cost expenses and expenses before a trip
def test_zero_expense(trip_client, expense_trip, expense_data):
    client, _ = trip_client
    expense_data["amount"] = "0.00"
    expense_data["date"] = "2026-12-01"

    response = client.post(
        f"/trips/{expense_trip['id']}/expenses",
        json=expense_data
    )

    assert response.status_code == 201
    assert response.json()["amount"] == "0.00"


# Reject an invalid expense category
def test_invalid_category(
    trip_client, expense_trip, expense_data
):
    client, _ = trip_client
    expense_data["category"] = "Invalid"

    response = client.post(
        f"/trips/{expense_trip['id']}/expenses",
        json=expense_data
    )

    assert response.status_code == 422


# Reject blank expense descriptions
def test_blank_expense_description(
    trip_client, expense_trip, expense_data
):
    client, _ = trip_client
    expense_data["description"] = "   "

    response = client.post(
        f"/trips/{expense_trip['id']}/expenses",
        json=expense_data
    )

    assert response.status_code == 422


# Check that an expense can be updated
def test_update_expense(trip_client, expense_trip, expense_data):
    client, engine = trip_client
    url = f"/trips/{expense_trip['id']}/expenses"
    expense = client.post(url, json=expense_data).json()
    expense_id = expense["id"]

    expense_data["amount"] = "300.50"

    response = client.put(
        f"/expenses/{expense_id}", json=expense_data
    )

    assert response.status_code == 200
    assert response.json()["amount"] == "300.50"

    with Session(engine) as db:
        assert db.get(Expense, expense_id).amount_cents == 30050


# Reject invalid updates without changing the saved expense
@pytest.mark.parametrize("field, value", [
    ("amount", "-100"),
    ("category", "Invalid")
])
def test_invalid_expense_update(
    trip_client, expense_trip, expense_data, field, value
):
    client, _ = trip_client
    url = f"/trips/{expense_trip['id']}/expenses"
    expense = client.post(url, json=expense_data).json()

    expense_data[field] = value

    response = client.put(
        f"/expenses/{expense['id']}",
        json=expense_data
    )

    assert response.status_code == 422
    assert client.get(url).json() == [expense]


# Reject updates to a missing expense
def test_update_missing_expense(trip_client, expense_data):
    client, _ = trip_client

    response = client.put("/expenses/999", json=expense_data)

    assert response.status_code == 404
    assert response.json() == {"detail": "Expense not found"}


# Check that an expense can be deleted
def test_delete_expense(trip_client, expense_trip, expense_data):
    client, _ = trip_client
    url = f"/trips/{expense_trip['id']}/expenses"
    expense = client.post(url, json=expense_data).json()

    response = client.delete(f"/expenses/{expense['id']}")

    assert response.status_code == 204
    assert response.content == b""
    assert client.get(url).json() == []


# Reject deletion of a missing expense
def test_delete_missing_expense(trip_client):
    client, _ = trip_client
    response = client.delete("/expenses/999")

    assert response.status_code == 404
    assert response.json() == {"detail": "Expense not found"}


# Delete associated expenses when their trip is deleted
def test_cascade_delete_expenses(
    trip_client, expense_trip, expense_data
):
    client, engine = trip_client
    trip_id = expense_trip["id"]

    expense = client.post(
        f"/trips/{trip_id}/expenses",
        json=expense_data
    ).json()

    assert client.delete(f"/trips/{trip_id}").status_code == 204

    with Session(engine) as db:
        assert db.get(Expense, expense["id"]) is None
