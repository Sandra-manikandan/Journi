import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { tripsApi } from "../api/client";
import PageHeader from "../components/PageHeader";
import TripCard from "../components/TripCard";
import { EmptyState, ErrorBanner, Loading } from "../components/Feedback";
import { formatCurrency, formatDateRange, getErrorMessage } from "../utils/format";

function localToday() {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${today.getFullYear()}-${month}-${day}`;
}

function Home() {
    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadTrips = async () => {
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
    };

    useEffect(() => {
        loadTrips();
    }, []);

    const { upcomingTrips, totalBudget, nextTrip } = useMemo(() => {
        const today = localToday();

        const upcoming = trips
            .filter((trip) => (trip.endDate || trip.startDate || "") >= today)
            .sort((a, b) => (a.startDate || "").localeCompare(b.startDate || ""));

        return {
            upcomingTrips: upcoming,
            totalBudget: trips.reduce((sum, trip) => sum + Number(trip.budget || 0), 0),
            nextTrip: upcoming[0] || null
        };
    }, [trips]);

    const highlightedTrips = upcomingTrips.length > 0 ? upcomingTrips : trips;

    return (
        <div className="home-page">
            <PageHeader
                eyebrow="YOUR TRAVEL NOTEBOOK"
                title="My Trips"
                subtitle="Every stay, meal, landmark and rupee — kept together in one calm place."
                actions={
                    <>
                        <Link to="/create-trip" className="btn btn-primary">
                            + Plan a new trip
                        </Link>
                        <Link to="/trips" className="btn btn-outline">
                            View all trips
                        </Link>
                    </>
                }
            />

            <section className="hero">
                <div className="hero-content">
                    <p className="eyebrow">HELLO, TRAVELLER ✨</p>

                    <h2>
                        {nextTrip
                            ? `Next stop: ${nextTrip.destination}`
                            : "Where are you going next?"}
                    </h2>

                    <p>
                        {nextTrip
                            ? `${nextTrip.name} · ${formatDateRange(
                                  nextTrip.startDate,
                                  nextTrip.endDate
                              )}. Your plans are waiting for you.`
                            : "Keep your trips, places and memories beautifully organized."}
                    </p>

                    <div className="hero-actions">
                        <Link to="/create-trip" className="btn btn-secondary">
                            Start planning
                        </Link>

                        {nextTrip && (
                            <Link to={`/trips/${nextTrip.id}`} className="btn btn-hero-ghost">
                                Open {nextTrip.name} →
                            </Link>
                        )}
                    </div>
                </div>

                <div className="hero-art" aria-hidden="true">
                    ✈
                </div>
            </section>

            {!loading && !error && (
                <section className="stat-strip" aria-label="Trip summary">
                    <div className="stat-card">
                        <span className="stat-icon">🧳</span>
                        <div>
                            <p className="stat-value">{trips.length}</p>
                            <p className="stat-label">
                                {trips.length === 1 ? "trip planned" : "trips planned"}
                            </p>
                        </div>
                    </div>

                    <div className="stat-card">
                        <span className="stat-icon">🗓️</span>
                        <div>
                            <p className="stat-value">{upcomingTrips.length}</p>
                            <p className="stat-label">
                                {upcomingTrips.length === 1 ? "upcoming trip" : "upcoming trips"}
                            </p>
                        </div>
                    </div>

                    <div className="stat-card">
                        <span className="stat-icon">₹</span>
                        <div>
                            <p className="stat-value">{formatCurrency(totalBudget)}</p>
                            <p className="stat-label">total planned budget</p>
                        </div>
                    </div>
                </section>
            )}

            {error && <ErrorBanner message={error} onRetry={loadTrips} />}

            {loading && <Loading label="Loading your trips..." />}

            {!loading && !error && (
                <>
                    <div className="section-heading">
                        <div>
                            <h2>
                                {upcomingTrips.length > 0 ? "Upcoming trips" : "Your trips"}
                            </h2>
                            <p className="section-caption">
                                {highlightedTrips.length} of {trips.length}{" "}
                                {trips.length === 1 ? "trip" : "trips"} shown
                            </p>
                        </div>

                        <Link to="/trips" className="text-link">
                            Manage all trips →
                        </Link>
                    </div>

                    {trips.length === 0 ? (
                        <EmptyState
                            icon="🧭"
                            title="No trips yet"
                            message="Start with a destination. Journi will keep the rest organized."
                            actionLabel="Create your first trip"
                            actionTo="/create-trip"
                        />
                    ) : (
                        <div className="trip-grid">
                            {highlightedTrips.map((trip, index) => (
                                <TripCard key={trip.id} trip={trip} index={index} />
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default Home;
