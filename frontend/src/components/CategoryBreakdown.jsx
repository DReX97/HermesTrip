import { formatMoney } from '../utils/money';

const colors = {
    Transport: '#27c8f5',
    Accommodation: '#ff9b42',
    Food: '#4ade80',
    Activities: '#e8f52b',
    Shopping: '#b5a7ff',
    Other: '#b6cbd8'
};

// Display spending grouped by category
function CategoryBreakdown({ budget, categories }) {
    const total = Number(budget.total_expenses);

    return (
        <section className="panel cut mb-4">
            <h2>CATEGORY BREAKDOWN</h2>

            <div className="row g-4 mt-1">
                {categories.map(category => {
                    const amount = Number(
                        budget.category_breakdown[category] || 0
                    );

                    const percentage =
                        total > 0 ? (amount / total) * 100 : 0;

                    return (
                        <div className="col-md-6" key={category}>
                            <div className="d-flex
                                justify-content-between mb-2">

                                <span className="muted-text">
                                    {category}
                                </span>

                                <strong>{formatMoney(amount)}</strong>
                            </div>

                            <div
                                className="progress"
                                role="progressbar"
                                aria-label={`${category} share of expenses`}
                                aria-valuenow={percentage}
                                aria-valuemin={0}
                                aria-valuemax={100}
                            >
                                <div
                                    className="progress-bar"
                                    style={{
                                        width: `${percentage}%`,
                                        backgroundColor: colors[category]
                                    }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

export default CategoryBreakdown;
