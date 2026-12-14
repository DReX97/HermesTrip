import { useEffect, useState } from 'react';

import api from '../api/api';
import ActivityForm from '../components/ActivityForm';
import ConfirmDialog from '../components/ConfirmDialog';

function Itinerary({ trip }) {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [editingActivity, setEditingActivity] = useState(null);
    const [activityToDelete, setActivityToDelete] = useState(null);

    // Retrieve activities for the selected trip
    useEffect(() => {
        let ignore = false;

        api.get(`/trips/${trip.id}/activities`)
            .then(response => {
                if (!ignore) {
                    setActivities(response.data);
                }
            })
            .catch(() => {
                if (!ignore) {
                    setLoadError('Unable to retrieve activities.');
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
    }, [trip.id]);

    // Open the form for creating or editing an activity
    function openForm(activity = null) {
        setEditingActivity(activity);
        setError('');
        setShowForm(true);
    }

    // Create or update an activity
    async function saveActivity(form) {
        setSaving(true);
        setError('');

        try {
            if (editingActivity) {
                const response = await api.put(
                    `/activities/${editingActivity.id}`,
                    form
                );

                setActivities(previous =>
                    previous.map(activity =>
                        activity.id === editingActivity.id
                            ? response.data
                            : activity
                    )
                );
            } else {
                const response = await api.post(
                    `/trips/${trip.id}/activities`,
                    form
                );

                setActivities(previous => [
                    ...previous,
                    response.data
                ]);
            }

            setShowForm(false);
            setEditingActivity(null);

        } catch (error) {
            const detail = error.response?.data?.detail;

            setError(
                typeof detail === 'string'
                    ? detail
                    : Array.isArray(detail)
                        ? detail.map(item => item.msg).join('. ')
                        : 'Unable to save activity.'
            );
        } finally {
            setSaving(false);
        }
    }

    // Delete an activity after confirmation
    async function deleteActivity() {
        if (!activityToDelete) return;

        setSaving(true);
        setError('');

        try {
            await api.delete(
                `/activities/${activityToDelete.id}`
            );

            setActivities(previous =>
                previous.filter(
                    activity => activity.id !== activityToDelete.id
                )
            );
        } catch {
            setError('Unable to delete activity.');
        } finally {
            setSaving(false);
            setActivityToDelete(null);
        }
    }

    // Sort activities by date and time
    const sortedActivities = [...activities].sort((a, b) =>
        a.date.localeCompare(b.date) ||
        (a.time || '').localeCompare(b.time || '') ||
        a.id - b.id
    );

    // Group activities by their scheduled date
    const dates = [
        ...new Set(sortedActivities.map(activity => activity.date))
    ];

    function formatDate(date) {
        return new Date(`${date}T00:00:00Z`).toLocaleDateString(
            'en-IE',
            {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                timeZone: 'UTC'
            }
        );
    }

    return (
        <>
            {activityToDelete && (
                <ConfirmDialog
                    title="Delete Activity?"
                    message={`Are you sure you want to delete
                        "${activityToDelete.title}"?
                        This action cannot be undone.`}
                    confirmLabel="Delete Activity"
                    onConfirm={deleteActivity}
                    onCancel={() => setActivityToDelete(null)}
                    busy={saving}
                />
            )}

            <div className="d-flex flex-wrap
                            justify-content-between
                            align-items-center gap-3 mb-4">
                <div>
                    <h2>ITINERARY</h2>
                    <p className="muted-text mb-0">
                        Plot your adventure one day at a time.
                    </p>
                </div>

                <button
                    className="btn btn-primary cut-sm"
                    onClick={() => openForm()}
                    disabled={
                        saving || showForm || loading || !!loadError
                    }
                >
                    + ADD ACTIVITY
                </button>
            </div>

            {(error || loadError) && (
                <div className="alert alert-danger" role="alert">
                    {error || loadError}
                </div>
            )}

            {showForm && (
                <ActivityForm
                    key={editingActivity?.id ?? 'new'}
                    trip={trip}
                    activity={editingActivity}
                    onSave={saveActivity}
                    onCancel={() => {
                        setShowForm(false);
                        setEditingActivity(null);
                        setError('');
                    }}
                    saving={saving}
                />
            )}

            {loading && <p>Loading itinerary...</p>}

            {!loading && !loadError && (
                <>
                    <p className="muted-text">
                        {activities.length} {activities.length === 1
                            ? 'activity'
                            : 'activities'}
                    </p>

                    <hr />

                    {activities.length === 0 && (
                        <div className="panel">
                            No activities scheduled.
                            Add your first activity to begin.
                        </div>
                    )}

                    {dates.map(date => (
                        <section
                            className="timeline-day"
                            key={date}
                        >
                            <h3 className="cyan-text">
                                {formatDate(date)}
                            </h3>

                            {sortedActivities
                                .filter(activity =>
                                    activity.date === date
                                )
                                .map(activity => (
                                    <article
                                        className="panel cut mb-3"
                                        key={activity.id}
                                    >
                                        <div className="d-flex
                                            flex-wrap
                                            justify-content-between
                                            align-items-center gap-3">

                                            <div>
                                                <p className="cyan-text mb-1">
                                                    {activity.time
                                                        ? activity.time.slice(0, 5)
                                                        : 'Any time'}
                                                </p>

                                                <h3>{activity.title}</h3>

                                                <p className="muted-text mb-0">
                                                    {activity.description}
                                                </p>
                                            </div>

                                            <div className="d-flex gap-2">
                                                <button
                                                    className="btn btn-outline-light"
                                                    disabled={saving || showForm}
                                                    onClick={() => openForm(activity)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="btn btn-outline-danger"
                                                    disabled={saving || showForm}
                                                    onClick={() =>
                                                        setActivityToDelete(activity)
                                                    }
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                        </section>
                    ))}
                </>
            )}
        </>
    );
}

export default Itinerary;
