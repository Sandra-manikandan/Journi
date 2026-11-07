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
import StarRating from "../components/StarRating";
import { ErrorBanner, Loading } from "../components/Feedback";
import {
    formatCurrency,
    formatDateRange,
    getErrorMessage
} from "../utils/format";

const baseTabs = [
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

    const loadSummary = useCallback(async (showLoader = true) => {
        if (showLoader) {
            setLoading(true);
        }
        setError("");

        try {
            const data = await tripsApi.summary(id);
            setSummary(data);
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        } finally {
            if (showLoader) {
                setLoading(false);
            }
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
                    backLabel="Back to my trips"
                />
                <ErrorBanner message={error || "Trip not found."} onRetry={loadSummary} />
            </div>
        );
    }

    const tabs = summary.successful
        ? [...baseTabs, { to: "journal", label: "Journal", icon: "📖" }]
        : baseTabs;

    return (
        <div className="trip-details-page">
            <Link to="/trips" className="breadcrumb trip-breadcrumb">
                ← Back to my trips
            </Link>

            <section className="trip-hero">
                <div className="trip-hero-top">
                    <div>
                        <div className="trip-hero-badges">
                            <span
                                className={`status-badge ${
                                    summary.successful
                                        ? "status-complete"
                                        : "status-planned"
                                }`}
                            >
                                {summary.successful ? "Completed trip" : "Planned trip"}
                            </span>

                            {summary.successful && summary.satisfaction ? (
                                <span className="trip-hero-rating">
                                    <StarRating
                                        value={summary.satisfaction}
                                        size="sm"
                                        readOnly
                                    />
                                    <span>{summary.satisfaction} / 5</span>
                                </span>
                            ) : null}
                        </div>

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

                        {summary.partners && (
                            <p className="trip-hero-partners">👥 {summary.partners}</p>
                        )}

                        {summary.description && (
                            <p className="trip-hero-description">{summary.description}</p>
                        )}
                    </div>

                    <div className="trip-hero-actions">
                        {summary.successful && (
                            <Link
                                to={`/trips/${id}/journal`}
                                className="btn btn-hero-ghost"
                            >
                                Open journal
                            </Link>
                        )}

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
                        <span>Partners</span>
                        <strong>{summary.partners || "Solo trip"}</strong>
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

            <Outlet
                context={{
                    summary,
                    refreshSummary: () => loadSummary(false)
                }}
            />

            {confirmDelete && (
                <ConfirmDialog
                    title="Delete this trip?"
                    message={`"${summary.name}" and everything inside it — including its journal — will be permanently deleted. This cannot be undone.`}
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
