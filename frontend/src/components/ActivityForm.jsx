import { useState } from 'react';

// Reusable form for creating and editing activities
function ActivityForm({
    trip,
    activity,
    onSave,
    onCancel,
    saving
}) {
    const [form, setForm] = useState({
        title: activity?.title || '',
        date: activity?.date || trip.start_date,
        time: activity?.time?.slice(0, 5) || '',
        description: activity?.description || ''
    });

    // Update the selected field
    function handleChange(event) {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    // Submit the activity details
    function handleSubmit(event) {
        event.preventDefault();

        onSave({
            ...form,
            title: form.title.trim(),
            time: form.time || null,
            description: form.description.trim() || null
        });
    }

    return (
        <section className="panel mb-4">
            <h2>{activity ? 'Edit Activity' : 'New Activity'}</h2>

            <form onSubmit={handleSubmit}>
                <div className="row g-3">
                    <div className="col-12">
                        <label htmlFor="title" className="form-label">
                            Activity title
                        </label>

                        <input
                            id="title"
                            name="title"
                            className="form-control"
                            value={form.title}
                            onChange={handleChange}
                            maxLength={100}
                            required
                        />
                    </div>

                    <div className="col-md-6">
                        <label
                            htmlFor="activity-date"
                            className="form-label"
                        >
                            Date
                        </label>

                        <input
                            id="activity-date"
                            name="date"
                            type="date"
                            className="form-control"
                            value={form.date}
                            min={trip.start_date}
                            max={trip.end_date}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="col-md-6">
                        <label htmlFor="time" className="form-label">
                            Time (optional)
                        </label>

                        <input
                            id="time"
                            name="time"
                            type="time"
                            step="60"
                            className="form-control"
                            value={form.time}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="col-12">
                        <label
                            htmlFor="description"
                            className="form-label"
                        >
                            Description (optional)
                        </label>

                        <textarea
                            id="description"
                            name="description"
                            className="form-control"
                            rows={3}
                            maxLength={500}
                            value={form.description}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                <div className="d-flex gap-2 mt-4">
                    <button
                        type="submit"
                        className="btn btn-primary cut-sm"
                        disabled={saving}
                    >
                        {saving ? 'Saving...' : 'Save Activity'}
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

export default ActivityForm;
