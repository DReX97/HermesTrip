import { useState, useEffect } from 'react';
import api from './api/api';
import Layout from './components/Layout';
import MyTrips from './pages/MyTrips';
import Home from './pages/Home';
import TripWorkspace from './pages/TripWorkSpace';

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
                if (!ignore){
                    setTrips(response.data);
                }
            })
            .catch(() => {
                if (!ignore){
                    setError('Unable to retrieve trips.');
                }
            })
            .finally(() => {
              if (!ignore) {
                setLoading(false);
              }
            });
        
        return () => {
            ignore = true;
        };
    }, []);

    // Navigate between pages
    function navigate(nextPage) {
        if (nextPage === 'home' || nextPage === 'trips') {
            setSelectedTripId(null);
        }

        setPage(nextPage);
    }

    // Select a trip and open its overview
    function viewTrip(trip) {
        setSelectedTripId(trip.id);
        setPage('overview');
    }

    return (
        <Layout
            page={page}
            onNavigate={navigate}
            selectedTrip={selectedTrip}
        >
            {page === 'home' && (
                <Home onExplore={() => navigate('trips')} />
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

            {selectedTrip &&
                ['overview', 'itinerary', 'expenses', 'budget'].includes(page) && (
                    <TripWorkspace
                        key={selectedTrip.id}
                        trip={selectedTrip}
                        page={page}
                        onNavigate={navigate}
                    />
                )}
        </Layout>
    );
}

export default App;
