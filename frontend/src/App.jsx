import { useState, useEffect } from 'react';
import api from './api/api';

function App() {
    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Retrieve trips from the backend
    useEffect(() => {
        api.get('/trips')
            .then(response => {
                setTrips(response.data);
            })
            .catch(error => {
                console.error(error);
                setError('Unable to retrieve trips.');
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    return (
        <div className="container py-5">
            <h1>HermesTrip</h1>
            <p>Plan your journey. Manage your budget.</p>

            <h2>My Trips</h2>

            {loading && <p>Loading trips...</p>}

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {!loading && !error && trips.length === 0 && (
                <p>No trips found.</p>
            )}

            <div className="row g-3">
                {trips.map(trip => (
                    <div className="col-md-4" key={trip.id}>
                        <div className="card h-100">
                            <div className="card-body">
                                <h3>{trip.name}</h3>
                                <p>{trip.destination}</p>
                                <p>
                                    {trip.start_date} — {trip.end_date}
                                </p>
                                <strong>
                                    Budget: €{trip.budget}
                                </strong>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default App;
