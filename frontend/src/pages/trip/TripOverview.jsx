import { Link, useOutletContext, useParams } from "react-router-dom";
import {
    formatCurrency,
    formatDate,
    formatDateRange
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

function TripOverview() {
    const { id } = useParams();
    const { summary } = useOutletContext();

    const budget = Number(summary.budget || 0);
    const actual = Number(summary.totalActualExpenses || 0);
    const estimated = Number(summary.totalEstimatedExpenses || 0);

    const actualPercent = budget > 0 ? Math.min((actual / budget) * 100, 100) : 0;
    const estimatedPercent = budget > 0 ? Math.min((estimated / budget) * 100, 100) : 0;
    const overBudget = actual > budget;

    return (
        <div className="overview-page">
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
                            <span>Estimated budget</span>
                            <strong>{formatCurrency(summary.budget)}</strong>
                        </div>

                        <div className="info-item">
                            <span>Number of places</span>
                            <strong>{summary.placeCount}</strong>
                        </div>

                        <div className="info-item">
                            <span>Stay</span>
                            <strong>{summary.primaryStay || "Not added yet"}</strong>
                        </div>

                        <div className="info-item">
                            <span>Dates</span>
                            <strong>{formatDateRange(summary.startDate, summary.endDate)}</strong>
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
                {sections.map((section) => (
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
