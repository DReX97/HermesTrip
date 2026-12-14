// Display the calculated budget information
function BudgetSummary({ budget }) {
    const currency = new Intl.NumberFormat('en-IE', {
        style: 'currency',
        currency: 'EUR'
    });

    const utilisation = Number(budget.utilisation);

    const statuses = {
        normal: { label: 'Within budget', color: 'success' },
        warning: { label: 'Approaching budget limit', color: 'warning' },
        limit_reached: { label: 'Budget limit reached', color: 'danger' },
        over_budget: { label: 'Over budget', color: 'danger' }
    };

    const status = statuses[budget.status];

    return (
        <section className="mb-4">
            <div className="row g-3">
                <div className="col-md-4">
                    <div className="panel cut h-100">
                        <p className="muted-text">Total budget</p>
                        <div className="budget-value cyan-text">
                            {currency.format(Number(budget.budget))}
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="panel cut h-100">
                        <p className="muted-text">Amount spent</p>
                        <div className="budget-value">
                            {currency.format(Number(budget.total_expenses))}
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="panel cut h-100">
                        <p className="muted-text">Remaining balance</p>
                        <div className={`budget-value ${
                            Number(budget.remaining_budget) < 0
                                ? 'danger-text'
                                : 'success-text'
                        }`}>
                            {currency.format(
                                Number(budget.remaining_budget)
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="panel cut mt-3">
                <div className="d-flex justify-content-between mb-2">
                    <span>Budget utilisation</span>
                    <strong>{utilisation.toFixed(2)}%</strong>
                </div>

                <div
                    className="progress"
                    role="progressbar"
                    aria-label="Budget utilisation"
                    aria-valuenow={Math.min(utilisation, 100)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                >
                    <div
                        className={`progress-bar bg-${status.color}`}
                        style={{
                            width: `${Math.min(utilisation, 100)}%`
                        }}
                    />
                </div>

                <p className={`budget-status status-${status.color} mt-3 mb-0`}>
                    {status.label}
                </p>
            </div>
        </section>
    );
}

export default BudgetSummary;
