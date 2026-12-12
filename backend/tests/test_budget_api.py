from decimal import Decimal

import pytest


# Create a trip with a budget of 500 euros
@pytest.fixture
def budget_trip(trip_client, trip_data):
    client, _ = trip_client
    trip_data["budget"] = "500.00"

    response = client.post("/trips", json=trip_data)

    assert response.status_code == 201
    return response.json()


# Create an expense for testing
def add_expense(client, trip_id, amount, category="Food"):
    response = client.post(
        f"/trips/{trip_id}/expenses",
        json={
            "description": "Test expense",
            "category": category,
            "amount": amount,
            "date": "2027-01-10"
        }
    )

    assert response.status_code == 201
    return response.json()


# Check the budget when there are no expenses
def test_empty_budget(trip_client, budget_trip):
    client, _ = trip_client
    trip_id = budget_trip["id"]

    response = client.get(f"/trips/{trip_id}/budget")

    assert response.status_code == 200
    data = response.json()

    assert data["budget"] == "500.00"
    assert data["total_expenses"] == "0.00"
    assert data["remaining_budget"] == "500.00"
    assert Decimal(data["utilisation"]) == Decimal("0")
    assert data["status"] == "normal"
    assert data["category_breakdown"] == {}


# Check monetary precision, categories and trip isolation
def test_budget_totals(trip_client, budget_trip, trip_data):
    client, _ = trip_client
    trip_id = budget_trip["id"]

    add_expense(client, trip_id, "0.10")
    add_expense(client, trip_id, "0.20")
    add_expense(client, trip_id, "125.50", "Transport")

    other_trip = client.post("/trips", json=trip_data).json()
    add_expense(client, other_trip["id"], "450.00")

    response = client.get(f"/trips/{trip_id}/budget")

    assert response.status_code == 200
    data = response.json()

    assert data["total_expenses"] == "125.80"
    assert data["remaining_budget"] == "374.20"
    assert Decimal(data["utilisation"]) == Decimal("25.16")
    assert data["status"] == "normal"
    assert data["category_breakdown"] == {
        "Food": "0.30",
        "Transport": "125.50"
    }


# Check all budget warning thresholds
@pytest.mark.parametrize("amount, expected_status", [
    ("399.99", "normal"),
    ("400.00", "warning"),
    ("500.00", "limit_reached"),
    ("500.01", "over_budget")
])
def test_budget_status(
    trip_client, budget_trip, amount, expected_status
):
    client, _ = trip_client
    trip_id = budget_trip["id"]

    add_expense(client, trip_id, amount)

    response = client.get(f"/trips/{trip_id}/budget")

    assert response.status_code == 200
    data = response.json()

    assert data["status"] == expected_status
    assert Decimal(data["remaining_budget"]) == (
        Decimal("500.00") - Decimal(amount)
    )


# Recalculate the budget after updating and deleting an expense
def test_budget_recalculation(trip_client, budget_trip):
    client, _ = trip_client
    trip_id = budget_trip["id"]
    url = f"/trips/{trip_id}/budget"

    expense = add_expense(client, trip_id, "100.00")
    expense_id = expense["id"]

    assert client.get(url).json()["total_expenses"] == "100.00"

    response = client.put(
        f"/expenses/{expense_id}",
        json={
            "description": "Updated expense",
            "category": "Food",
            "amount": "400.00",
            "date": "2027-01-10"
        }
    )

    assert response.status_code == 200

    data = client.get(url).json()
    assert data["total_expenses"] == "400.00"
    assert data["status"] == "warning"

    response = client.delete(f"/expenses/{expense_id}")

    assert response.status_code == 204

    data = client.get(url).json()
    assert data["total_expenses"] == "0.00"
    assert data["remaining_budget"] == "500.00"
    assert data["status"] == "normal"


# Return a clear error for a missing trip
def test_missing_trip_budget(trip_client):
    client, _ = trip_client

    response = client.get("/trips/999/budget")

    assert response.status_code == 404
    assert response.json() == {"detail": "Trip not found"}
