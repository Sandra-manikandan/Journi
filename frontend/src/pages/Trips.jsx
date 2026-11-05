import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { tripsApi } from "../api/client";
import ConfirmDialog from "../components/ConfirmDialog";
import PageHeader from "../components/PageHeader";
import TripCard from "../components/TripCard";
import { EmptyState, ErrorBanner, Loading } from "../components/Feedback";
import { getErrorMessage } from "../utils/format";

function Trip() {
    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [tripToDelete, setTripToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [actionError, setActionError] = useState("");

    const loadTrips = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await tripsApi.list();
            setTrips(Array.isArray(data) ? data : []);
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadTrips();
    }, [loadTrips]);

    const visibleTrips = useMemo(() => {
        const query = search.trim().toLowerCase();

        return trips
            .filter((trip) => {
                if (!query) {
                    return true;
                }

                return (
                    (trip.name || "").toLowerCase().includes(query) ||
                    (trip.destination || "").toLowerCase().includes(query)
                );
            })
            .sort((a, b) => (a.startDate || "").localeCompare(b.startDate || ""));
    }, [trips, search]);

    const handleDelete = async () => {
        if (!tripToDelete) {
            return;
        }

        setDeleting(true);
        setActionError("");

        try {
            await tripsApi.remove(tripToDelete.id);
            setTrips((current) => current.filter((trip) => trip.id !== tripToDelete.id));
            setTripToDelete(null);
        } catch (requestError) {
            setActionError(getErrorMessage(requestError));
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="trips-page">
            <PageHeader
                eyebrow="YOUR JOURNEYS"
                title="My Trips"
                subtitle="Open a trip to manage its stay, places, food, transport, expenses and notes."
                actions={
                    <Link to="/create-trip" className="btn btn-primary">
                        + Create Trip
                    </Link>
                }
            />

            {actionError && <ErrorBanner message={actionError} />}

            {error && <ErrorBanner message={error} onRetry={loadTrips} />}

            {loading && <Loading label="Loading your trips..." />}

            {!loading && !error && trips.length > 0 && (
                <div className="list-toolbar">
                    <div className="search-box">
                        <span aria-hidden="true">⌕</span>
                        <input
                            type="search"
                            placeholder="Search by trip name or destination..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            aria-label="Search trips"
                        />
                    </div>

                    <span className="list-count">
                        {visibleTrips.length}{" "}
                        {visibleTrips.length === 1 ? "trip" : "trips"}
                    </span>
                </div>
            )}

            {!loading && !error && trips.length === 0 && (
                <EmptyState
                    icon="🧭"
                    title="No trips yet"
                    message="Start planning your next adventure. Everything you add will live here."
                    actionLabel="Create your first trip"
                    actionTo="/create-trip"
                />
            )}

            {!loading && !error && trips.length > 0 && visibleTrips.length === 0 && (
                <EmptyState
                    icon="🔎"
                    title="No matching trips"
                    message="Try a different trip name or destination."
                    actionLabel="Clear search"
                    onAction={() => setSearch("")}
                />
            )}

            {!loading && !error && visibleTrips.length > 0 && (
                <div className="trip-grid">
                    {visibleTrips.map((trip, index) => (
                        <TripCard
                            key={trip.id}
                            trip={trip}
                            index={index}
                            onDelete={setTripToDelete}
                        />
                    ))}
                </div>
            )}

            {tripToDelete && (
                <ConfirmDialog
                    title="Delete this trip?"
                    message={`"${tripToDelete.name}" and all of its stays, places, food, transport, expenses and notes will be permanently deleted.`}
                    confirmLabel="Delete trip"
                    busy={deleting}
                    onConfirm={handleDelete}
                    onClose={() => setTripToDelete(null)}
                />
            )}
        </div>
    );
}

export default Trip;
