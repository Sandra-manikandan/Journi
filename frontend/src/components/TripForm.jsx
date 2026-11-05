import { useState } from "react";
import { Link } from "react-router-dom";
import FormField from "./FormField";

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
    const [description, setDescription] = useState(initialData.description || "");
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

        onSubmit({
            name: name.trim(),
            destination: destination.trim(),
            startDate,
            endDate,
            budget: budgetValue,
            description: description.trim()
        });
    };

    return (
        <form className="trip-form" onSubmit={handleSubmit}>
            {(validationError || serverError) && (
                <div className="error-banner" role="alert">
                    {validationError || serverError}
                </div>
            )}

            <FormField label="Trip name">
                <input
                    type="text"
                    placeholder="Goa Trip"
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

            <FormField
                label="Estimated budget (₹)"
                hint="You can adjust this later as your plans change."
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

            <FormField label="Short description">
                <textarea
                    rows="4"
                    placeholder="A 4-day trip with friends, exploring beaches and cafes."
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                />
            </FormField>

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
