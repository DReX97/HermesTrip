from decimal import Decimal


# Convert and validate an expense amount
def validate_expense(amount):
    amount = Decimal(str(amount))

    if not amount.is_finite() or amount < 0:
        raise ValueError("Expense must be a non-negative number")

    return amount


# Convert and validate the trip budget
def validate_budget(budget):
    budget = Decimal(str(budget))

    if not budget.is_finite() or budget <= 0:
        raise ValueError("Budget must be a positive number")

    return budget


# Calculate the total cost of all expenses
def calculate_total_expenses(expenses):
    return sum(
        (validate_expense(amount) for amount in expenses),
        Decimal("0")
    )


# Calculate how much budget is left
def calculate_remaining_budget(budget, expenses):
    budget = validate_budget(budget)

    return budget - calculate_total_expenses(expenses)


# Calculate the percentage of budget spent
def calculate_budget_utilisation(budget, expenses):
    budget = validate_budget(budget)

    return (calculate_total_expenses(expenses) / budget) * 100


# Determine the current budget status
def get_budget_status(budget, expenses):
    utilisation = calculate_budget_utilisation(budget, expenses)

    if utilisation > 100:
        return "over_budget"
    elif utilisation == 100:
        return "limit_reached"
    elif utilisation >= 80:
        return "warning"
    else:
        return "normal"


# Group expenses and calculate each category total
def calculate_category_breakdown(expenses):
    breakdown = {}

    for expense in expenses:
        category = expense["category"]
        amount = validate_expense(expense["amount"])

        # Add the amount to the category total
        breakdown[category] = breakdown.get(category, 0) + amount

    return breakdown
