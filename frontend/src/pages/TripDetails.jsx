import { useCallback, useEffect, useState } from "react";
import {
    Link,
    NavLink,
    Outlet,
    useNavigate,
    useParams
} from "react-router-dom";
import { tripsApi } from "../api/client";
import ConfirmDialog from "../components/ConfirmDialog";
import PageHeader from "../components/PageHeader";
import { ErrorBanner, Loading } from "../components/Feedback";
import {
    formatCurrency,
    formatDateRange,
    getErrorMessage
} from "../utils/format";

const tabs = [
    { to: "", label: "Overview", icon: "◇", end: true },
    { to: "stay", label: "Stay", icon: "🛏" },
    { to: "places", label: "Places", icon: "📍" },
    { to: "food", label: "Food", icon: "🍽" },
    { to: "transport", label: "Transport", icon: "🚌" },
    { to: "expenses", label: "Expenses", icon: "₹" },
    { to: "notes", label: "Notes", icon: "✎" }
];

function TripDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    const loadSummary = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await tripsApi.summary(id);
            setSummary(data);
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadSummary();
    }, [loadSummary]);

    const handleDelete = async () => {
        setDeleting(true);
        setDeleteError("");

        try {
            await tripsApi.remove(id);
            navigate("/trips");
        } catch (requestError) {
            setDeleteError(getErrorMessage(requestError));
            setDeleting(false);
        }
    };

    if (loading) {
        return <Loading label="Opening your trip..." />;
    }

    if (error || !summary) {
        return (
            <div>
                <PageHeader
                    eyebrow="TRIP"
                    title="We couldn't open this trip"
                    backTo="/trips"
                    backLabel="Back to My Trips"
                />
                <ErrorBanner message={error || "Trip not found."} onRetry={loadSummary} />
            </div>
        );
    }

    return (
        <div className="trip-details-page">
            <Link to="/trips" className="breadcrumb trip-breadcrumb">
                ← Back to My Trips
            </Link>

            <section className="trip-hero">
                <div className="trip-hero-top">
                    <div>
                        <p className="eyebrow eyebrow-light">YOUR TRIP</p>
                        <h1>{summary.name}</h1>

                        <p className="trip-hero-meta">
                            <span>📍 {summary.destination}</span>
                            <span>·</span>
                            <span>{formatDateRange(summary.startDate, summary.endDate)}</span>
                            <span>·</span>
                            <span>
                                {summary.durationDays}{" "}
                                {summary.durationDays === 1 ? "day" : "days"}
                            </span>
                        </p>

                        {summary.description && (
                            <p className="trip-hero-description">{summary.description}</p>
                        )}
                    </div>

                    <div className="trip-hero-actions">
                        <Link
                            to={`/trips/${id}/edit`}
                            className="btn btn-hero-ghost"
                        >
                            Edit trip
                        </Link>

                        <button
                            type="button"
                            className="btn btn-hero-danger"
                            onClick={() => setConfirmDelete(true)}
                        >
                            Delete
                        </button>
                    </div>
                </div>

                <div className="trip-hero-stats">
                    <div>
                        <span>Budget</span>
                        <strong>{formatCurrency(summary.budget)}</strong>
                    </div>
                    <div>
                        <span>Stay</span>
                        <strong>{summary.primaryStay || "Not added"}</strong>
                    </div>
                    <div>
                        <span>Places</span>
                        <strong>{summary.placeCount}</strong>
                    </div>
                    <div>
                        <span>Actual spend</span>
                        <strong>{formatCurrency(summary.totalActualExpenses)}</strong>
                    </div>
                </div>
            </section>

            {deleteError && <ErrorBanner message={deleteError} />}

            <nav className="trip-tabs" aria-label="Trip sections">
                {tabs.map((tab) => (
                    <NavLink
                        key={tab.label}
                        to={tab.to ? `/trips/${id}/${tab.to}` : `/trips/${id}`}
                        end={tab.end}
                        className={({ isActive }) =>
                            `trip-tab${isActive ? " active" : ""}`
                        }
                    >
                        <span aria-hidden="true">{tab.icon}</span>
                        {tab.label}
                    </NavLink>
                ))}
            </nav>

            <Outlet context={{ summary, refreshSummary: loadSummary }} />

            {confirmDelete && (
                <ConfirmDialog
                    title="Delete this trip?"
                    message={`"${summary.name}" and every detail inside it will be permanently deleted. This cannot be undone.`}
                    confirmLabel="Delete trip"
                    busy={deleting}
                    onConfirm={handleDelete}
                    onClose={() => setConfirmDelete(false)}
                />
            )}
        </div>
    );
}

export default TripDetails;
