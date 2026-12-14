import { useEffect, useState } from 'react';

import api from '../api/api';
import ExpenseForm from '../components/ExpenseForm';
import ConfirmDialog from '../components/ConfirmDialog';
import CategoryBreakdown from '../components/CategoryBreakdown';
import { formatMoney } from '../utils/money';

const categories = [
    'Transport', 'Accommodation', 'Food',
    'Activities', 'Shopping', 'Other'
];

function Expenses({
    trip, budget, showBreakdown, onExpensesChanged, children
}) {
    const [expenses, setExpenses] = useState(null);
    const [form, setForm] = useState(null);
    const [expenseToDelete, setExpenseToDelete] = useState(null);
    const [filter, setFilter] = useState('All');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [loadError, setLoadError] = useState('');

    // Retrieve expenses for the selected trip
    useEffect(() => {
        let ignore = false;

        api.get(`/trips/${trip.id}/expenses`)
            .then(response => {
                if (!ignore) setExpenses(response.data);
            })
            .catch(() => {
                if (!ignore) {
                    setLoadError('Unable to retrieve expenses.');
                }
            });

        return () => {
            ignore = true;
        };
    }, [trip.id]);

    // Open the form for creating or editing
    function openForm(expense = null) {
        setError('');
        setForm({ expense });
    }

    // Create or update an expense
    async function saveExpense(data) {
        setBusy(true);
        setError('');

        try {
            const editing = form.expense;

            const response = editing
                ? await api.put(`/expenses/${editing.id}`, data)
                : await api.post(`/trips/${trip.id}/expenses`, data);

            setExpenses(previous => editing
                ? previous.map(item =>
                    item.id === editing.id ? response.data : item
                )
                : [...previous, response.data]
            );

            setForm(null);
            onExpensesChanged();
        } catch (error) {
            const detail = error.response?.data?.detail;

            setError(
                Array.isArray(detail)
                    ? detail.map(item => item.msg).join('. ')
                    : detail || 'Unable to save expense.'
            );
        } finally {
            setBusy(false);
        }
    }

    // Delete an expense after confirmation
    async function deleteExpense() {
        setBusy(true);
        setError('');

        try {
            await api.delete(`/expenses/${expenseToDelete.id}`);

            setExpenses(previous => previous.filter(
                item => item.id !== expenseToDelete.id
            ));

            onExpensesChanged();
        } catch {
            setError('Unable to delete expense.');
        } finally {
            setBusy(false);
            setExpenseToDelete(null);
        }
    }

    // Filter and sort expenses
    const visibleExpenses = (expenses || [])
        .filter(item => filter === 'All' || item.category === filter)
        .sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);

    return (
        <>
            <div className="d-flex flex-wrap justify-content-between
                            align-items-center gap-3 mb-4">
                <div>
                    <h2>{showBreakdown ? 'Budget' : 'Expenses'}</h2>
                    <p className="muted-text">
                        Record and review your expedition spending.
                    </p>
                </div>

                <button
                    className="btn btn-primary cut-sm"
                    disabled={busy || !!form || expenses === null}
                    onClick={() => openForm()}
                >
                    + ADD EXPENSE
                </button>
            </div>

            {children}

            {(error || loadError) && (
                <div className="alert alert-danger" role="alert">
                    {error || loadError}
                </div>
            )}

            {form && (
                <ExpenseForm
                    key={form.expense?.id ?? 'new'}
                    trip={trip}
                    expense={form.expense}
                    categories={categories}
                    saving={busy}
                    onSave={saveExpense}
                    onCancel={() => {
                        setForm(null);
                        setError('');
                    }}
                />
            )}

            {showBreakdown && budget && (
                <CategoryBreakdown
                    budget={budget}
                    categories={categories}
                />
            )}

            {expenses === null && !loadError && (
                <p>Loading expenses...</p>
            )}

            {expenses !== null && (
                <section className="panel">
                    <div className="d-flex flex-wrap
                                    justify-content-between gap-3 mb-3">
                        <h2>Expense Log</h2>

                        <select
                            className="form-select w-auto"
                            aria-label="Filter by category"
                            value={filter}
                            onChange={event => setFilter(event.target.value)}
                        >
                            <option value="All">All categories</option>

                            {categories.map(category => (
                                <option key={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>

                    {visibleExpenses.length === 0 ? (
                        <p className="muted-text">No expenses found.</p>
                    ) : (
                        <div className="table-responsive">
                            <table className="table expense-table align-middle">
                                <thead>
                                    <tr>
                                        <th scope="col">Expense</th>
                                        <th scope="col">Category</th>
                                        <th scope="col">Date</th>
                                        <th scope="col">Amount</th>
                                        <th scope="col">Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {visibleExpenses.map(expense => (
                                        <tr key={expense.id}>
                                            <td>{expense.description}</td>
                                            <td>{expense.category}</td>
                                            <td>{expense.date}</td>
                                            <td>{formatMoney(expense.amount)}</td>
                                            <td>
                                                <div className="d-flex gap-2">
                                                    <button
                                                        className="btn btn-outline-light btn-sm"
                                                        disabled={busy || !!form}
                                                        onClick={() => openForm(expense)}
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="btn btn-outline-danger btn-sm"
                                                        disabled={busy || !!form}
                                                        onClick={() => setExpenseToDelete(expense)}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            )}

            {expenseToDelete && (
                <ConfirmDialog
                    title="Delete Expense?"
                    message={`Delete "${expenseToDelete.description}"?
                        This action cannot be undone.`}
                    confirmLabel="Delete Expense"
                    onConfirm={deleteExpense}
                    onCancel={() => setExpenseToDelete(null)}
                    busy={busy}
                />
            )}
        </>
    );
}

export default Expenses;
