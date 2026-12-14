import { useState } from 'react';

import MoneyInput from './MoneyInput';
import { normaliseMoney } from '../utils/money';

// Reusable form for creating and editing expenses
function ExpenseForm({
    trip,
    expense,
    categories,
    onSave,
    onCancel,
    saving
}) {
    const [form, setForm] = useState({
        description: expense?.description || '',
        category: expense?.category || 'Transport',
        amount: expense?.amount || '',
        date: expense?.date || trip.start_date
    });

    const [amountError, setAmountError] = useState('');

    // Update the selected field
    function handleChange(event) {
        const { name, value } = event.target;

        if (name === 'amount') {
            setAmountError('');
        }

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    // Validate and submit the expense
    function handleSubmit(event) {
        event.preventDefault();

        const amount = normaliseMoney(form.amount, true);

        if (amount === null) {
            setAmountError('Enter a valid expense amount.');
            return;
        }

        onSave({
            ...form,
            description: form.description.trim(),
            amount
        });
    }

    return (
        <section className="panel mb-4">
            <h2>{expense ? 'Edit Expense' : 'New Expense'}</h2>

            <form onSubmit={handleSubmit}>
                <div className="row g-3">
                    <div className="col-md-6">
                        <label
                            htmlFor="expense-description"
                            className="form-label"
                        >
                            Description
                        </label>

                        <input
                            id="expense-description"
                            name="description"
                            className="form-control"
                            value={form.description}
                            onChange={handleChange}
                            maxLength={200}
                            required
                        />
                    </div>

                    <div className="col-md-6">
                        <label
                            htmlFor="category"
                            className="form-label"
                        >
                            Category
                        </label>

                        <select
                            id="category"
                            name="category"
                            className="form-select"
                            value={form.category}
                            onChange={handleChange}
                            required
                        >
                            {categories.map(category => (
                                <option
                                    key={category}
                                    value={category}
                                >
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="col-md-6">
                        <MoneyInput
                            id="amount"
                            name="amount"
                            label="Amount (€)"
                            value={form.amount}
                            onChange={handleChange}
                            error={amountError}
                        />
                    </div>

                    <div className="col-md-6">
                        <label
                            htmlFor="expense-date"
                            className="form-label"
                        >
                            Date
                        </label>

                        <input
                            id="expense-date"
                            name="date"
                            type="date"
                            className="form-control"
                            value={form.date}
                            onChange={handleChange}
                            required
                        />
                    </div>
                </div>

                <div className="d-flex gap-2 mt-4">
                    <button
                        type="submit"
                        className="btn btn-primary cut-sm"
                        disabled={saving}
                    >
                        {saving ? 'Saving...' : 'Save Expense'}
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

export default ExpenseForm;
