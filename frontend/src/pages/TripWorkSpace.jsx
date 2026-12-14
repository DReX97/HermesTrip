import { useEffect, useState } from 'react';

import api from '../api/api';
import BudgetSummary from '../components/BudgetSummary';
import Itinerary from './Itinerary';
import Expenses from './Expenses';

function TripWorkspace({ trip, page, onNavigate }) {
    const [budget, setBudget] = useState(null);
    const [error, setError] = useState('');
    const [revision, setRevision] = useState(0);

    const tabs = ['overview', 'itinerary', 'expenses', 'budget'];

    // Retrieve the budget analysis
    useEffect(() => {
        let ignore = false;

        api.get(`/trips/${trip.id}/budget`)
            .then(response => {
                if (!ignore) {
                    setBudget(response.data);
                }
            })
            .catch(() => {
                if (!ignore) {
                    setError('Unable to retrieve budget information.');
                }
            });

        return () => {
            ignore = true;
        };
    }, [trip.id, revision]);

    function refreshBudget() {
        setBudget(null);
        setError('');
        setRevision(previous => previous + 1);
    }

    // Shared budget display
    const budgetSection = error
        ? <div className="alert alert-danger">{error}</div>
        : budget
            ? <BudgetSummary budget={budget} />
            : <p>Loading budget information...</p>;

    return (
        <>
            <button
                className="btn btn-outline-light mb-4"
                onClick={() => onNavigate('trips')}
            >
                ‹ MY TRIPS
            </button>

            <section className="hero-panel cut mb-3">
                <p className="section-label">Trip Workspace</p>
                <h1>{trip.name}</h1>
                <p>{trip.destination}</p>
                <p className="muted-text mb-0">
                    {trip.start_date} — {trip.end_date}
                </p>
            </section>

            <nav className="workspace-tabs mb-4"
                 aria-label="Trip workspace navigation">
                {tabs.map(tab => (
                    <button
                        key={tab}
                        className={`workspace-tab ${
                            page === tab ? 'active' : ''
                        }`}
                        aria-current={
                            page === tab ? 'page' : undefined
                        }
                        onClick={() => onNavigate(tab)}
                    >
                        {tab}
                    </button>
                ))}
            </nav>

            {page === 'overview' && (
                <>
                    {budgetSection}

                    <section className="panel cut">
                        <h2>Expedition Brief</h2>

                        <p className="muted-text">
                            Manage your itinerary and travel budget.
                        </p>

                        <div className="d-flex flex-wrap gap-2">
                            <button
                                className="btn btn-primary cut-sm"
                                onClick={() => onNavigate('itinerary')}
                            >
                                View Itinerary
                            </button>

                            <button
                                className="btn btn-outline-light"
                                onClick={() => onNavigate('expenses')}
                            >
                                Manage Expenses
                            </button>
                        </div>
                    </section>
                </>
            )}

            {page === 'itinerary' && (
                <Itinerary key={trip.id} trip={trip} />
            )}

            {['expenses', 'budget'].includes(page) && (
                <Expenses
                    key={trip.id}
                    trip={trip}
                    budget={budget}
                    showBreakdown={page === 'budget'}
                    onExpensesChanged={refreshBudget}
                >
                    {budgetSection}
                </Expenses>
            )}
        </>
    );
}

export default TripWorkspace;
