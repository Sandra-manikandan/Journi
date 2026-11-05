import { Link } from "react-router-dom";

export function Loading({ label = "Loading..." }) {
    return (
        <div className="loading-block" role="status">
            <div className="spinner" />
            <p>{label}</p>
        </div>
    );
}

export function ErrorBanner({ message, onRetry }) {
    return (
        <div className="error-banner" role="alert">
            <span>{message}</span>
            {onRetry && (
                <button type="button" className="btn btn-sm btn-outline" onClick={onRetry}>
                    Try again
                </button>
            )}
        </div>
    );
}

export function EmptyState({ icon = "✦", title, message, actionLabel, actionTo, onAction }) {
    return (
        <div className="empty-state">
            <div className="empty-icon">{icon}</div>
            <h2>{title}</h2>
            {message && <p>{message}</p>}

            {actionLabel && actionTo && (
                <Link to={actionTo} className="btn btn-primary">
                    {actionLabel}
                </Link>
            )}

            {actionLabel && !actionTo && onAction && (
                <button type="button" className="btn btn-primary" onClick={onAction}>
                    {actionLabel}
                </button>
            )}
        </div>
    );
}
