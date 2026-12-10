from services.budget_service import (
    calculate_total_expenses,
    calculate_remaining_budget,
    calculate_budget_utilisation,
    get_budget_status,
    calculate_category_breakdown
)

from decimal import Decimal

import pytest


# Test the total cost of multiple expenses
def test_total_expenses():
    expenses = [100.00, 50.00, 25.00]

    assert calculate_total_expenses(expenses) == 175.00


# Test when there are no expenses
def test_no_expenses():
    expenses = []

    assert calculate_total_expenses(expenses) == 0


# Test the remaining budget
def test_remaining_budget():
    assert calculate_remaining_budget(1000, [200, 100]) == 700


# Test a budget with no expenses
def test_unused_budget():
    assert calculate_remaining_budget(1000, []) == 1000


# Test when expenses exceed the budget
def test_over_budget():
    assert calculate_remaining_budget(1000, [1200]) == -200


# Test the percentage of budget spent
def test_budget_utilisation():
    assert calculate_budget_utilisation(1000, [250]) == 25.0


# Test utilisation with no expenses
def test_zero_utilisation():
    assert calculate_budget_utilisation(1000, []) == 0.0


# Test utilisation when over budget
def test_over_budget_utilisation():
    assert calculate_budget_utilisation(1000, [1200]) == 120.0


# Test spending within the budget
def test_normal_status():
    assert get_budget_status(1000, [500]) == "normal"


# Test the warning threshold
def test_warning_status():
    assert get_budget_status(1000, [800]) == "warning"


# Test when the budget limit is reached
def test_limit_reached_status():
    assert get_budget_status(1000, [1000]) == "limit_reached"


# Test when the budget is exceeded
def test_over_budget_status():
    assert get_budget_status(1000, [1200]) == "over_budget"


# Test expenses grouped by category
def test_category_breakdown():
    expenses = [
        {"category": "Food", "amount": 50},
        {"category": "Transport", "amount": 100},
        {"category": "Food", "amount": 25}
    ]

    assert calculate_category_breakdown(expenses) == {
        "Food": 75,
        "Transport": 100
    }


# Test category breakdown with no expenses
def test_empty_category_breakdown():
    assert calculate_category_breakdown([]) == {}


# Test accurate monetary calculations
def test_monetary_precision():
    assert calculate_total_expenses([0.1, 0.2]) == Decimal("0.30")


# Test that negative expenses are rejected
def test_negative_expense():
    with pytest.raises(ValueError):
        calculate_total_expenses([-50])


# Test that a zero budget is rejected
def test_zero_budget():
    with pytest.raises(ValueError):
        calculate_budget_utilisation(0, [100])


# Test that a negative budget is rejected
def test_negative_budget():
    with pytest.raises(ValueError):
        calculate_remaining_budget(-1000, [100])


# Test accurate category totals
def test_category_precision():
    expenses = [
        {"category": "Food", "amount": 0.1},
        {"category": "Food", "amount": 0.2}
    ]

    assert calculate_category_breakdown(expenses) == {
        "Food": Decimal("0.30")
    }


# Test that invalid category expenses are rejected
def test_negative_category_expense():
    expenses = [{"category": "Food", "amount": -50}]

    with pytest.raises(ValueError):
        calculate_category_breakdown(expenses)
