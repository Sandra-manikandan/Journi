import { Link } from "react-router-dom";
import { formatCurrency, formatDateRange, getDurationDays } from "../utils/format";

const covers = ["🌴", "🏔️", "🏙️", "🏖️", "🌄", "🧭"];

export default function TripCard({ trip, index = 0, onDelete }) {
    const cover = covers[index % covers.length];
    const duration = trip.durationDays ?? getDurationDays(trip.startDate, trip.endDate);

    return (
        <article className="trip-card">
            <Link to={`/trips/${trip.id}`} className="trip-card-link">
                <div className={`trip-card-cover cover-${(index % 6) + 1}`}>
                    <span className="trip-cover-emoji" aria-hidden="true">
                        {cover}
                    </span>
                    <span className="trip-cover-days">
                        {duration} {duration === 1 ? "day" : "days"}
                    </span>
                </div>

                <div className="trip-card-body">
                    <p className="trip-card-kicker">
                        TRIP {String(index + 1).padStart(2, "0")}
                    </p>

                    <h3>{trip.name}</h3>

                    <p className="trip-card-destination">📍 {trip.destination}</p>

                    <div className="trip-card-meta">
                        <span>{formatDateRange(trip.startDate, trip.endDate)}</span>
                        <strong>{formatCurrency(trip.budget)}</strong>
                    </div>
                </div>
            </Link>

            {onDelete && (
                <div className="trip-card-actions">
                    <Link to={`/trips/${trip.id}`} className="btn btn-sm btn-outline">
                        View
                    </Link>

                    <Link to={`/trips/${trip.id}/edit`} className="btn btn-sm btn-outline">
                        Edit
                    </Link>

                    <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => onDelete(trip)}
                    >
                        Delete
                    </button>
                </div>
            )}
        </article>
    );
}
