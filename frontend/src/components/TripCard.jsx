function TripCard({ trip, onView, onEdit, onDelete, busy }) {
    const budget = new Intl.NumberFormat('en-IE', {
        style: 'currency',
        currency: 'EUR'
    }).format(Number(trip.budget));

    return (
        <article className="trip-card cut h-100">
            <div className="trip-banner">
                <p className="section-label">Expedition</p>
                <h3>{trip.name}</h3>
                <p className="muted-text mb-0">
                    {trip.destination}
                </p>
            </div>

            <div className="p-3">
                <p className="muted-text">
                    {trip.start_date} — {trip.end_date}
                </p>

                <small>Total budget</small>
                <h3 className="cyan-text">{budget}</h3>

                <hr />

                <div className="d-flex flex-wrap gap-2">
                    <button
                        className="btn btn-primary cut-sm"
                        disabled={busy}
                        onClick={() => onView(trip)}
                    >
                        View Trip →
                    </button>

                    <button
                        className="btn btn-outline-light"
                        disabled={busy}
                        onClick={() => onEdit(trip)}
                    >
                        Edit
                    </button>

                    <button
                        className="btn btn-outline-danger"
                        disabled={busy}
                        onClick={() => onDelete(trip)}
                    >
                        Delete
                    </button>
                </div>
            </div>
        </article>
    );
}

export default TripCard;
