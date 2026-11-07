import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { tripsApi } from "../api/client";
import ConfirmDialog from "../components/ConfirmDialog";
import PageHeader from "../components/PageHeader";
import TripCard from "../components/TripCard";
import { EmptyState, ErrorBanner, Loading } from "../components/Feedback";
import { getErrorMessage } from "../utils/format";

function localToday() {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${today.getFullYear()}-${month}-${day}`;
}

const filters = [
    { id: "all", label: "All trips" },
    { id: "upcoming", label: "Upcoming" },
    { id: "completed", label: "Completed" }
];

function Trips() {
    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");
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

    const stats = useMemo(() => {
        const today = localToday();
        const completed = trips.filter((trip) => trip.successful).length;
        const upcoming = trips.filter(
            (trip) =>
                !trip.successful &&
                (trip.endDate || trip.startDate || "") >= today
        ).length;

        return { completed, upcoming };
    }, [trips]);

    const visibleTrips = useMemo(() => {
        const query = search.trim().toLowerCase();
        const today = localToday();

        return trips
            .filter((trip) => {
                if (filter === "completed" && !trip.successful) {
                    return false;
                }

                if (
                    filter === "upcoming" &&
                    (trip.successful ||
                        (trip.endDate || trip.startDate || "") < today)
                ) {
                    return false;
                }

                if (!query) {
                    return true;
                }

                return (
                    (trip.name || "").toLowerCase().includes(query) ||
                    (trip.destination || "").toLowerCase().includes(query) ||
                    (trip.partners || "").toLowerCase().includes(query)
                );
            })
            .sort((a, b) => (a.startDate || "").localeCompare(b.startDate || ""));
    }, [trips, search, filter]);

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
                eyebrow="YOUR TRAVEL NOTEBOOK"
                title="My trips"
                subtitle="Every journey you have planned or lived, kept together. Completed trips open into a journal."
                actions={
                    <Link to="/trips/new" className="btn btn-primary">
                        + Plan a trip
                    </Link>
                }
            />

            {!loading && !error && trips.length > 0 && (
                <section className="mini-stats" aria-label="Trip overview">
                    <div className="mini-stat">
                        <span className="mini-stat-icon">🧳</span>
                        <div>
                            <strong>{trips.length}</strong>
                            <span>{trips.length === 1 ? "trip" : "trips"}</span>
                        </div>
                    </div>

                    <div className="mini-stat">
                        <span className="mini-stat-icon">📖</span>
                        <div>
                            <strong>{stats.completed}</strong>
                            <span>completed</span>
                        </div>
                    </div>

                    <div className="mini-stat">
                        <span className="mini-stat-icon">🗓️</span>
                        <div>
                            <strong>{stats.upcoming}</strong>
                            <span>upcoming</span>
                        </div>
                    </div>
                </section>
            )}

            {actionError && <ErrorBanner message={actionError} />}

            {error && <ErrorBanner message={error} onRetry={loadTrips} />}

            {loading && <Loading label="Loading your trips..." />}

            {!loading && !error && trips.length > 0 && (
                <div className="list-toolbar">
                    <div className="search-box">
                        <span aria-hidden="true">⌕</span>
                        <input
                            type="search"
                            placeholder="Search by name, destination or partner..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            aria-label="Search trips"
                        />
                    </div>

                    <div className="filter-row" role="group" aria-label="Filter trips">
                        {filters.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                className={`filter-pill${
                                    filter === item.id ? " active" : ""
                                }`}
                                onClick={() => setFilter(item.id)}
                            >
                                {item.label}
                            </button>
                        ))}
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
                    title="Your notebook is empty"
                    message="Plan your first trip, then mark it complete to write the story in its journal."
                    actionLabel="Plan your first trip"
                    actionTo="/trips/new"
                />
            )}

            {!loading && !error && trips.length > 0 && visibleTrips.length === 0 && (
                <EmptyState
                    icon="🔎"
                    title="No matching trips"
                    message="Try another search or switch the filter."
                    actionLabel="Clear filters"
                    onAction={() => {
                        setSearch("");
                        setFilter("all");
                    }}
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
                    message={`"${tripToDelete.name}" and everything inside it — including its journal — will be permanently deleted.`}
                    confirmLabel="Delete trip"
                    busy={deleting}
                    onConfirm={handleDelete}
                    onClose={() => setTripToDelete(null)}
                />
            )}
        </div>
    );
}

export default Trips;
