import { useState } from "react";
import { Link } from "react-router-dom";
import FormField from "./FormField";
import StarRating from "./StarRating";

function TripForm({
    initialData = {},
    onSubmit,
    submitting = false,
    serverError = "",
    submitLabel = "Create Trip",
    cancelTo = "/trips"
}) {
    const [name, setName] = useState(initialData.name || "");
    const [destination, setDestination] = useState(initialData.destination || "");
    const [startDate, setStartDate] = useState(initialData.startDate || "");
    const [endDate, setEndDate] = useState(initialData.endDate || "");
    const [budget, setBudget] = useState(
        initialData.budget !== undefined && initialData.budget !== null
            ? String(initialData.budget)
            : ""
    );
    const [partners, setPartners] = useState(initialData.partners || "");
    const [description, setDescription] = useState(initialData.description || "");
    const [successful, setSuccessful] = useState(Boolean(initialData.successful));
    const [satisfaction, setSatisfaction] = useState(initialData.satisfaction || 0);
    const [validationError, setValidationError] = useState("");

    const handleSubmit = (event) => {
        event.preventDefault();
        setValidationError("");

        if (!name.trim()) {
            setValidationError("Please give your trip a name.");
            return;
        }

        if (!destination.trim()) {
            setValidationError("Please enter a destination.");
            return;
        }

        if (!startDate || !endDate) {
            setValidationError("Please choose both a start and an end date.");
            return;
        }

        if (endDate < startDate) {
            setValidationError("The end date cannot be before the start date.");
            return;
        }

        const budgetValue = Number(budget);

        if (budget === "" || !Number.isFinite(budgetValue) || budgetValue < 0) {
            setValidationError("Please enter a valid budget.");
            return;
        }

        if (successful && !satisfaction) {
            setValidationError("Choose a satisfaction level for this successful trip.");
            return;
        }

        onSubmit({
            name: name.trim(),
            destination: destination.trim(),
            startDate,
            endDate,
            budget: budgetValue,
            partners: partners.trim() || null,
            description: description.trim(),
            successful,
            satisfaction: successful ? satisfaction : null
        });
    };

    return (
        <form className="trip-form" onSubmit={handleSubmit}>
            {(validationError || serverError) && (
                <div className="error-banner" role="alert">
                    {validationError || serverError}
                </div>
            )}

            <section className="form-section">
                <h3 className="form-section-title">The trip</h3>

                <FormField label="Trip name">
                    <input
                        type="text"
                        placeholder="Goa with friends"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        required
                    />
                </FormField>

                <FormField label="Destination">
                    <input
                        type="text"
                        placeholder="Goa, India"
                        value={destination}
                        onChange={(event) => setDestination(event.target.value)}
                        required
                    />
                </FormField>

                <div className="form-grid">
                    <FormField label="Start date">
                        <input
                            type="date"
                            value={startDate}
                            onChange={(event) => setStartDate(event.target.value)}
                            required
                        />
                    </FormField>

                    <FormField label="End date">
                        <input
                            type="date"
                            value={endDate}
                            min={startDate || undefined}
                            onChange={(event) => setEndDate(event.target.value)}
                            required
                        />
                    </FormField>
                </div>
            </section>

            <section className="form-section">
                <h3 className="form-section-title">People and money</h3>

                <FormField
                    label="Trip partners"
                    hint="Optional. Separate names with commas."
                >
                    <input
                        type="text"
                        placeholder="Aarav, Meera, Sam"
                        value={partners}
                        onChange={(event) => setPartners(event.target.value)}
                    />
                </FormField>

                <FormField
                    label="Budget (₹)"
                    hint="A rough total is enough — you can change it later."
                >
                    <input
                        type="number"
                        min="0"
                        step="1"
                        placeholder="15000"
                        value={budget}
                        onChange={(event) => setBudget(event.target.value)}
                        required
                    />
                </FormField>
            </section>

            <section className="form-section">
                <h3 className="form-section-title">A little context</h3>

                <FormField label="Notes about this trip">
                    <textarea
                        rows="4"
                        placeholder="Why this trip, who it's for, what you're looking forward to..."
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                    />
                </FormField>
            </section>

            <section className="form-section">
                <h3 className="form-section-title">How did it go?</h3>

                <label className="checkbox-row">
                    <input
                        type="checkbox"
                        checked={successful}
                        onChange={(event) => setSuccessful(event.target.checked)}
                    />

                    <span>
                        <strong>This trip was a success</strong>
                        <small>
                            Mark it complete to unlock the travel journal and rate
                            the experience.
                        </small>
                    </span>
                </label>

                {successful && (
                    <div className="rating-field">
                        <span className="rating-label">Satisfaction level</span>
                        <StarRating
                            value={satisfaction}
                            onChange={setSatisfaction}
                            size="lg"
                        />
                        <span className="rating-value">
                            {satisfaction ? `${satisfaction} / 5` : "Pick a rating"}
                        </span>
                    </div>
                )}
            </section>

            <div className="form-actions">
                <Link to={cancelTo} className="btn btn-ghost">
                    Cancel
                </Link>

                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submitting}
                >
                    {submitting ? "Saving..." : submitLabel}
                </button>
            </div>
        </form>
    );
}

export default TripForm;
