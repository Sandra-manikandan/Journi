import { useEffect, useState } from "react";
import { Link, useOutletContext, useParams } from "react-router-dom";
import { tripsApi } from "../../api/client";
import StarRating from "../../components/StarRating";
import { ErrorBanner } from "../../components/Feedback";
import {
    formatCurrency,
    formatDate,
    formatDateRange,
    getErrorMessage
} from "../../utils/format";

const sections = [
    {
        to: "stay",
        icon: "🛏",
        title: "Stay",
        description: "Hotels, check-in times and booking details."
    },
    {
        to: "places",
        icon: "📍",
        title: "Places",
        description: "Sights to see and entry fees to plan for."
    },
    {
        to: "food",
        icon: "🍽",
        title: "Food",
        description: "Restaurants, meals and food budgets."
    },
    {
        to: "transport",
        icon: "🚌",
        title: "Transport",
        description: "Tickets, routes and travel arrangements."
    },
    {
        to: "expenses",
        icon: "₹",
        title: "Expenses",
        description: "Estimated vs actual spending, all totalled."
    },
    {
        to: "notes",
        icon: "✎",
        title: "Notes",
        description: "Checklists and anything else to remember."
    }
];

const journalSection = {
    to: "journal",
    icon: "📖",
    title: "Journal",
    description: "Dated diary entries from this successful trip."
};

function TripOverview() {
    const { id } = useParams();
    const { summary, refreshSummary } = useOutletContext();

    const [successful, setSuccessful] = useState(Boolean(summary.successful));
    const [satisfaction, setSatisfaction] = useState(summary.satisfaction || 0);
    const [savingStatus, setSavingStatus] = useState(false);
    const [statusError, setStatusError] = useState("");
    const [statusSaved, setStatusSaved] = useState(false);

    useEffect(() => {
        setSuccessful(Boolean(summary.successful));
        setSatisfaction(summary.satisfaction || 0);
    }, [summary.successful, summary.satisfaction]);

    const budget = Number(summary.budget || 0);
    const actual = Number(summary.totalActualExpenses || 0);
    const estimated = Number(summary.totalEstimatedExpenses || 0);

    const actualPercent = budget > 0 ? Math.min((actual / budget) * 100, 100) : 0;
    const estimatedPercent = budget > 0 ? Math.min((estimated / budget) * 100, 100) : 0;
    const overBudget = actual > budget;

    const handleStatusSave = async () => {
        setStatusError("");
        setStatusSaved(false);

        if (successful && !satisfaction) {
            setStatusError("Pick a satisfaction level before saving.");
            return;
        }

        setSavingStatus(true);

        try {
            await tripsApi.setSuccess(id, {
                successful,
                satisfaction: successful ? satisfaction : null
            });
            await refreshSummary();
            setStatusSaved(true);
        } catch (requestError) {
            setStatusError(getErrorMessage(requestError));
        } finally {
            setSavingStatus(false);
        }
    };

    const quickSections = successful
        ? [...sections, journalSection]
        : sections;

    return (
        <div className="overview-page">
            <section className={`success-card${successful ? " is-success" : ""}`}>
                <div className="success-card-head">
                    <div>
                        <p className="eyebrow">TRIP STATUS</p>
                        <h2>Was this trip a success?</h2>
                        <p>
                            Mark it complete when you get back. A successful trip
                            unlocks a dated travel journal and a satisfaction rating.
                        </p>
                    </div>

                    <span
                        className={`status-badge ${
                            successful ? "status-complete" : "status-planned"
                        }`}
                    >
                        {successful ? "Completed" : "Planned"}
                    </span>
                </div>

                <label className="checkbox-row success-checkbox">
                    <input
                        type="checkbox"
                        checked={successful}
                        onChange={(event) => {
                            setSuccessful(event.target.checked);
                            setStatusSaved(false);
                        }}
                    />

                    <span>
                        <strong>Yes, this trip was a success</strong>
                        <small>You can change this again at any time.</small>
                    </span>
                </label>

                {successful && (
                    <div className="success-rating">
                        <div className="rating-field">
                            <span className="rating-label">Satisfaction level</span>
                            <StarRating
                                value={satisfaction}
                                onChange={(value) => {
                                    setSatisfaction(value);
                                    setStatusSaved(false);
                                }}
                                size="lg"
                            />
                            <span className="rating-value">
                                {satisfaction ? `${satisfaction} / 5` : "Pick a rating"}
                            </span>
                        </div>

                        <div className="journal-cta">
                            <div>
                                <strong>Travel journal</strong>
                                <span>
                                    {summary.journalCount}{" "}
                                    {summary.journalCount === 1
                                        ? "entry written"
                                        : "entries written"}
                                </span>
                            </div>

                            <Link
                                to={`/trips/${id}/journal`}
                                className="btn btn-secondary btn-sm"
                            >
                                Open journal →
                            </Link>
                        </div>
                    </div>
                )}

                {statusError && <ErrorBanner message={statusError} />}

                <div className="success-actions">
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleStatusSave}
                        disabled={savingStatus}
                    >
                        {savingStatus ? "Saving..." : "Save trip status"}
                    </button>

                    {statusSaved && (
                        <span className="saved-note" role="status">
                            Status saved.
                        </span>
                    )}
                </div>
            </section>

            <div className="overview-grid">
                <section className="info-card">
                    <div className="card-heading">
                        <div>
                            <p className="eyebrow">THE BASICS</p>
                            <h2>Trip at a glance</h2>
                        </div>

                        <Link to={`/trips/${id}/edit`} className="text-link">
                            Edit details →
                        </Link>
                    </div>

                    <div className="info-list">
                        <div className="info-item">
                            <span>Destination</span>
                            <strong>{summary.destination}</strong>
                        </div>

                        <div className="info-item">
                            <span>Partners</span>
                            <strong>{summary.partners || "Solo trip"}</strong>
                        </div>

                        <div className="info-item">
                            <span>Duration</span>
                            <strong>
                                {summary.durationDays}{" "}
                                {summary.durationDays === 1 ? "day" : "days"}
                            </strong>
                        </div>

                        <div className="info-item">
                            <span>Start date</span>
                            <strong>{formatDate(summary.startDate)}</strong>
                        </div>

                        <div className="info-item">
                            <span>End date</span>
                            <strong>{formatDate(summary.endDate)}</strong>
                        </div>

                        <div className="info-item">
                            <span>Budget</span>
                            <strong>{formatCurrency(summary.budget)}</strong>
                        </div>

                        <div className="info-item">
                            <span>Status</span>
                            <strong>{summary.successful ? "Completed" : "Planned"}</strong>
                        </div>

                        <div className="info-item">
                            <span>Satisfaction</span>
                            <strong>
                                {summary.successful && summary.satisfaction ? (
                                    <span className="inline-rating">
                                        <StarRating
                                            value={summary.satisfaction}
                                            size="sm"
                                            readOnly
                                        />
                                        {summary.satisfaction} / 5
                                    </span>
                                ) : (
                                    "Not rated"
                                )}
                            </strong>
                        </div>

                        <div className="info-item">
                            <span>Journal entries</span>
                            <strong>{summary.journalCount}</strong>
                        </div>

                        <div className="info-item">
                            <span>Dates</span>
                            <strong>
                                {formatDateRange(summary.startDate, summary.endDate)}
                            </strong>
                        </div>
                    </div>

                    {summary.description && (
                        <div className="overview-description">
                            <span>About this trip</span>
                            <p>{summary.description}</p>
                        </div>
                    )}
                </section>

                <section className="budget-card">
                    <p className="eyebrow">MONEY CHECK</p>
                    <h2>Budget tracker</h2>

                    <div className="budget-row">
                        <span>Trip budget</span>
                        <strong>{formatCurrency(summary.budget)}</strong>
                    </div>

                    <div className="budget-row">
                        <span>Estimated expenses</span>
                        <strong>{formatCurrency(estimated)}</strong>
                    </div>

                    <div className="budget-row">
                        <span>Actual expenses</span>
                        <strong>{formatCurrency(actual)}</strong>
                    </div>

                    <div className="budget-progress">
                        <div className="progress-label">
                            <span>Actual spend</span>
                            <strong className={overBudget ? "text-danger" : ""}>
                                {budget > 0 ? `${Math.round(actualPercent)}%` : "—"}
                            </strong>
                        </div>

                        <div className="progress-track">
                            <div
                                className={`progress-fill${overBudget ? " danger" : ""}`}
                                style={{ width: `${actualPercent}%` }}
                            />
                        </div>
                    </div>

                    <div className="budget-progress">
                        <div className="progress-label">
                            <span>Planned spend</span>
                            <strong>{budget > 0 ? `${Math.round(estimatedPercent)}%` : "—"}</strong>
                        </div>

                        <div className="progress-track progress-track-muted">
                            <div
                                className="progress-fill muted"
                                style={{ width: `${estimatedPercent}%` }}
                            />
                        </div>
                    </div>

                    <div className={`remaining-box${overBudget ? " over" : ""}`}>
                        <span>{overBudget ? "Over budget by" : "Remaining budget"}</span>
                        <strong>
                            {formatCurrency(Math.abs(Number(summary.remainingBudget || 0)))}
                        </strong>
                    </div>

                    <Link to={`/trips/${id}/expenses`} className="btn btn-primary btn-block">
                        Manage expenses
                    </Link>
                </section>
            </div>

            <div className="section-heading">
                <div>
                    <h2>Plan the details</h2>
                    <p className="section-caption">
                        {summary.stayCount} stays · {summary.placeCount} places ·{" "}
                        {summary.foodCount} food entries · {summary.transportCount} transport
                        entries · {summary.noteCount} notes
                    </p>
                </div>
            </div>

            <div className="quick-grid">
                {quickSections.map((section) => (
                    <Link
                        key={section.to}
                        to={`/trips/${id}/${section.to}`}
                        className="quick-link"
                    >
                        <span className="quick-icon" aria-hidden="true">
                            {section.icon}
                        </span>

                        <span className="quick-text">
                            <strong>{section.title}</strong>
                            <span>{section.description}</span>
                        </span>

                        <span className="quick-arrow">→</span>
                    </Link>
                ))}
            </div>
        </div>
    );
}

export default TripOverview;
