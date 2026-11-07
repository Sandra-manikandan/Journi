export default function StarRating({
    value = 0,
    onChange,
    readOnly = false,
    size = "md",
    label = "Trip satisfaction"
}) {
    const stars = [1, 2, 3, 4, 5];
    const interactive = !readOnly && typeof onChange === "function";

    if (!interactive) {
        return (
            <span
                className={`stars stars-${size}`}
                role="img"
                aria-label={`${value || 0} out of 5 stars`}
            >
                {stars.map((star) => (
                    <span
                        key={star}
                        className={`star${star <= value ? " filled" : ""}`}
                        aria-hidden="true"
                    >
                        ★
                    </span>
                ))}
            </span>
        );
    }

    return (
        <div className={`star-input star-input-${size}`} role="radiogroup" aria-label={label}>
            {stars.map((star) => (
                <button
                    key={star}
                    type="button"
                    className={`star-button${star <= value ? " filled" : ""}`}
                    onClick={() => onChange(star)}
                    aria-label={`${star} star${star === 1 ? "" : "s"}`}
                    aria-pressed={star === value}
                >
                    ★
                </button>
            ))}
        </div>
    );
}
