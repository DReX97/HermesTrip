import { useState } from 'react';

function TripForm({ trip, onSave, onCancel, saving }) {
    const [form, setForm] = useState({
        name: trip?.name || '',
        destination: trip?.destination || '',
        start_date: trip?.start_date || '',
        end_date: trip?.end_date || '',
        budget: trip?.budget || ''
    });

    const [budgetError, setBudgetError] = useState('');

    // Update the selected form field
    function handleChange(event) {
        const { name, value } = event.target;

        // Allow commas and a maximum of two decimal places
        if (name === 'budget') {
            if (!/^[0-9,]*(\.[0-9]{0,2})?$/.test(value)) {
                return;
            }

            setBudgetError('');
        }

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    // Validate and submit the trip details
    function handleSubmit(event) {
        event.preventDefault();

        // Validate the monetary format
        const validBudget =
            /^(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+)(\.[0-9]{1,2})?$/;

        const budget = form.budget.replace(/,/g, '');

        if (!validBudget.test(form.budget) || Number(budget) <= 0) {
            setBudgetError('Enter a valid budget greater than zero.');
            return;
        }

        // Remove commas before sending the budget to the API
        onSave({
            ...form,
            budget
        });
    }

    return (
        <section className="panel mb-4">
            <h2>{trip ? 'Edit Trip' : 'New Trip'}</h2>

            <form onSubmit={handleSubmit}>
                <div className="row g-3">
                    <div className="col-md-6">
                        <label htmlFor="name" className="form-label">
                            Trip name
                        </label>
                        <input
                            id="name"
                            name="name"
                            className="form-control"
                            value={form.name}
                            onChange={handleChange}
                            maxLength={100}
                            required
                        />
                    </div>

                    <div className="col-md-6">
                        <label
                            htmlFor="destination"
                            className="form-label"
                        >
                            Destination
                        </label>
                        <input
                            id="destination"
                            name="destination"
                            className="form-control"
                            value={form.destination}
                            onChange={handleChange}
                            maxLength={100}
                            required
                        />
                    </div>

                    <div className="col-md-6">
                        <label
                            htmlFor="start_date"
                            className="form-label"
                        >
                            Start date
                        </label>
                        <input
                            id="start_date"
                            name="start_date"
                            type="date"
                            className="form-control"
                            value={form.start_date}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="col-md-6">
                        <label
                            htmlFor="end_date"
                            className="form-label"
                        >
                            End date
                        </label>
                        <input
                            id="end_date"
                            name="end_date"
                            type="date"
                            className="form-control"
                            value={form.end_date}
                            min={form.start_date}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="col-md-6">
                        <label
                            htmlFor="budget"
                            className="form-label"
                        >
                            Budget (€)
                        </label>
                        <input
                            id="budget"
                            name="budget"
                            type="text"
                            inputMode="decimal"
                            className={`form-control ${budgetError ? 'is-invalid' : ''}`}
                            value={form.budget}
                            onChange={handleChange}
                            placeholder="e.g. 3,000.00"
                            aria-invalid={!!budgetError}
                            aria-describedby="budget-error"
                            required
                        />

                        {budgetError && (
                            <div id="budget-error" className="invalid-feedback">
                                {budgetError}
                            </div>
                        )}
                        
                    </div>
                </div>

                <div className="d-flex gap-2 mt-4">
                    <button
                        type="submit"
                        className="btn btn-primary cut-sm"
                        disabled={saving}
                    >
                        {saving ? 'Saving...' : 'Save Trip'}
                    </button>

                    <button
                        type="button"
                        className="btn btn-outline-light"
                        onClick={onCancel}
                        disabled={saving}
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </section>
    );
}

export default TripForm;
