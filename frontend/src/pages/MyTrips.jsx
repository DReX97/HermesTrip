import { useState } from 'react';

import api from '../api/api';
import TripCard from '../components/TripCard';
import TripForm from '../components/TripForm';
import ConfirmDialog from '../components/ConfirmDialog';

function MyTrips({
    trips,
    setTrips,
    loading,
    loadError,
    onView
}) {
    const [showForm, setShowForm] = useState(false);
    const [editingTrip, setEditingTrip] = useState(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [tripToDelete, setTripToDelete] = useState(null);

    // Open the form for a new trip
    function openNewTrip() {
        setEditingTrip(null);
        setError('');
        setShowForm(true);
    }

    // Open the form with existing trip details
    function openEditTrip(trip) {
        setEditingTrip(trip);
        setError('');
        setShowForm(true);
    }

    // Create or update a trip
    async function saveTrip(form) {
        setSaving(true);
        setError('');

        try {
            if (editingTrip) {
                const response = await api.put(
                    `/trips/${editingTrip.id}`,
                    form
                );

                setTrips(previous =>
                    previous.map(trip =>
                        trip.id === editingTrip.id
                            ? response.data
                            : trip
                    )
                );
            } else {
                const response = await api.post('/trips', form);

                setTrips(previous => [
                    ...previous,
                    response.data
                ]);
            }

            setShowForm(false);
            setEditingTrip(null);

        } catch (error) {
            const detail = error.response?.data?.detail;

            setError(
                typeof detail === 'string'
                    ? detail
                    : Array.isArray(detail)
                        ? detail.map(item => item.msg).join('. ')
                        : 'Unable to save trip.'
            );
        } finally {
            setSaving(false);
        }
    }

    // Delete the selected trip after confirmation
    async function deleteTrip() {
        if (!tripToDelete) return;

        setSaving(true);
        setError('');

        try {
            await api.delete(`/trips/${tripToDelete.id}`);

            setTrips(previous =>
                previous.filter(
                    trip => trip.id !== tripToDelete.id
                )
            );
        } catch {
            setError('Unable to delete trip.');
        } finally {
            setSaving(false);
            setTripToDelete(null);
        }
    }

    return (
    <>
        {tripToDelete && (
            <ConfirmDialog
                title="Delete Trip?"
                message={
                    `Are you sure you want to delete "${tripToDelete.name}"?
                    All associated activities and expenses will also be
                    deleted. This action cannot be undone.`
                }
                confirmLabel="Delete Trip"
                onConfirm={deleteTrip}
                onCancel={() => setTripToDelete(null)}
                busy={saving}
            />
        )}
            <div className="d-flex flex-wrap
                            justify-content-between
                            align-items-center gap-3 mb-4">
                <div>
                    <p className="section-label">
                        Expedition Directory
                    </p>
                    <h1>MY TRIPS</h1>
                    <p className="muted-text">
                        Select an expedition or plan your next adventure.
                    </p>
                </div>

                <button
                    className="btn btn-primary cut-sm"
                    onClick={openNewTrip}
                    disabled={saving || loading || !!loadError}
                >
                    + NEW TRIP
                </button>
            </div>

            {(error || loadError) && (
                <div className="alert alert-danger" role="alert">
                    {error || loadError}
                </div>
            )}

            {showForm && (
                <TripForm
                    key={editingTrip?.id ?? 'new'}
                    trip={editingTrip}
                    saving={saving}
                    onSave={saveTrip}
                    onCancel={() => {
                        setShowForm(false);
                        setEditingTrip(null);
                        setError('');
                    }}
                />
            )}

            <hr />

            {loading ? (
                <p>Loading trips...</p>
            ) : !loadError && (
                <>
                    <p className="muted-text">
                        {trips.length} expeditions
                    </p>

                    {trips.length === 0 && (
                        <div className="panel">
                            No trips yet. Create your first expedition.
                        </div>
                    )}

                    <div className="row g-3">
                        {trips.map(trip => (
                            <div
                                className="col-sm-6 col-xl-4"
                                key={trip.id}
                            >
                                <TripCard
                                    trip={trip}
                                    onView={onView}
                                    onEdit={openEditTrip}
                                    onDelete={setTripToDelete}
                                    busy={saving || showForm}
                                />
                            </div>
                        ))}
                    </div>
                </>
            )}
        </>
    );
}

export default MyTrips;
