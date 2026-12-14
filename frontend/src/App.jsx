import { useState, useEffect } from 'react';
import api from './api/api';
import Layout from './components/Layout';
import MyTrips from './pages/MyTrips';
import Home from './pages/Home';

function App() {
    const [page, setPage] = useState('home');
    const [selectedTripId, setSelectedTripId] = useState(null);
    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const selectedTrip = trips.find(
        trip => trip.id === selectedTripId
    )

    // Retrieve trips from the backend
    useEffect(() => {

        let ignore = false;

        api.get('/trips')
            .then(response => {
                setTrips(response.data);
            })
            .catch(error => {
                console.error(error);
                setError('Unable to retrieve trips.');
            })
            .finally(() => {
              if (!ignore) {
                setLoading(false);
              }
            });
    }, []);

    // Select a trip and open its overview
    function viewTrip(trip) {
        setSelectedTripId(trip.id);
        setPage('overview');
    }

    return (
        <Layout
            page={page}
            onNavigate={setPage}
            selectedTrip={selectedTrip}
        >
            {page === 'home' && (
                <Home onExplore={() => setPage('trips')} />
            )}

            {page === 'trips' && (
                <MyTrips
                    trips={trips}
                    setTrips={setTrips}
                    loading={loading}
                    loadError={error}
                    onView={viewTrip}
                />
            )}

            {page === 'overview' && selectedTrip && (
                <>
                    <button
                        className="btn btn-outline-light mb-4"
                        onClick={() => setPage('trips')}
                    >
                        ‹ My Trips
                    </button>

                    <section className="hero-panel cut">
                        <p className="section-label">
                            Trip Overview
                        </p>

                        <h1>{selectedTrip.name}</h1>
                        <p>{selectedTrip.destination}</p>

                        <p className="muted-text">
                            {selectedTrip.start_date}
                            {' — '}
                            {selectedTrip.end_date}
                        </p>

                        <h3 className="cyan-text">
                            Budget: €{selectedTrip.budget}
                        </h3>
                    </section>
                </>
            )}
        </Layout>
    );
}

export default App;
