import { useState } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import { foodApi } from "../../api/client";
import ConfirmDialog from "../../components/ConfirmDialog";
import FormField from "../../components/FormField";
import { EmptyState, ErrorBanner, Loading } from "../../components/Feedback";
import Modal from "../../components/Modal";
import PageHeader from "../../components/PageHeader";
import useTripResource from "../../hooks/useTripResource";
import {
    formatCurrency,
    getErrorMessage,
    toNumberOrNull
} from "../../utils/format";

const mealTypes = [
    "Breakfast",
    "Lunch",
    "Dinner",
    "Snacks",
    "Drinks",
    "Other"
];

const emptyForm = {
    name: "",
    location: "",
    mealType: "Breakfast",
    estimatedPrice: "",
    notes: ""
};

const mealBadge = {
    Breakfast: "badge-amber",
    Lunch: "badge-green",
    Dinner: "badge-blue",
    Snacks: "badge-muted",
    Drinks: "badge-blue",
    Other: "badge-muted"
};

function Food() {
    const { id } = useParams();
    const { summary, refreshSummary } = useOutletContext();
    const { items, loading, error, reload } = useTripResource(foodApi, id);

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [actionError, setActionError] = useState("");

    const totalEstimated = items.reduce(
        (sum, item) => sum + Number(item.estimatedPrice || 0),
        0
    );

    const updateField = (field) => (event) =>
        setForm((current) => ({ ...current, [field]: event.target.value }));

    const openCreate = () => {
        setEditing(null);
        setForm(emptyForm);
        setFormError("");
        setModalOpen(true);
    };

    const openEdit = (food) => {
        setEditing(food);
        setForm({
            name: food.name || "",
            location: food.location || "",
            mealType: food.mealType || "Other",
            estimatedPrice: food.estimatedPrice ?? "",
            notes: food.notes || ""
        });
        setFormError("");
        setModalOpen(true);
    };

    const closeModal = () => {
        if (!saving) {
            setModalOpen(false);
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setFormError("");

        const payload = {
            name: form.name.trim(),
            location: form.location.trim(),
            mealType: form.mealType,
            estimatedPrice: toNumberOrNull(form.estimatedPrice),
            notes: form.notes.trim()
        };

        try {
            if (editing) {
                await foodApi.update(editing.id, payload);
            } else {
                await foodApi.create(id, payload);
            }

            setModalOpen(false);
            await reload();
            await refreshSummary();
        } catch (requestError) {
            setFormError(getErrorMessage(requestError));
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) {
            return;
        }

        setDeleting(true);
        setActionError("");

        try {
            await foodApi.remove(deleteTarget.id);
            setDeleteTarget(null);
            await reload();
            await refreshSummary();
        } catch (requestError) {
            setActionError(getErrorMessage(requestError));
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div>
            <PageHeader
                eyebrow={`${summary?.name || "TRIP"} · FOOD`}
                title="Food & restaurants"
                subtitle="Save the places you want to eat at and keep a simple food budget."
                actions={
                    <button type="button" className="btn btn-primary" onClick={openCreate}>
                        + Add food spot
                    </button>
                }
            />

            {actionError && <ErrorBanner message={actionError} />}
            {error && <ErrorBanner message={error} onRetry={reload} />}
            {loading && <Loading label="Loading food plans..." />}

            {!loading && !error && items.length === 0 && (
                <EmptyState
                    icon="🍽"
                    title="No food plans yet"
                    message="Add restaurants, cafés or meal budgets so you always know where to eat next."
                    actionLabel="Add a food spot"
                    onAction={openCreate}
                />
            )}

            {!loading && !error && items.length > 0 && (
                <>
                    <div className="metric-strip">
                        <div className="metric-card">
                            <span className="metric-label">Food entries</span>
                            <strong className="metric-value">{items.length}</strong>
                        </div>
                        <div className="metric-card">
                            <span className="metric-label">Total food budget</span>
                            <strong className="metric-value">
                                {formatCurrency(totalEstimated)}
                            </strong>
                        </div>
                        <div className="metric-card">
                            <span className="metric-label">Average per entry</span>
                            <strong className="metric-value">
                                {formatCurrency(totalEstimated / items.length)}
                            </strong>
                        </div>
                    </div>

                    <div className="entry-grid">
                        {items.map((food) => (
                            <article className="entry-card" key={food.id}>
                                <div className="entry-card-header">
                                    <div>
                                        <h3 className="entry-title">{food.name}</h3>
                                        <p className="entry-subtitle">
                                            📍 {food.location || "Location not set"}
                                        </p>
                                    </div>

                                    <span
                                        className={`badge ${
                                            mealBadge[food.mealType] || "badge-muted"
                                        }`}
                                    >
                                        {food.mealType || "Meal"}
                                    </span>
                                </div>

                                <div className="entry-facts">
                                    <div>
                                        <span className="fact-label">Meal type</span>
                                        <p className="fact-value">
                                            {food.mealType || "Not set"}
                                        </p>
                                    </div>

                                    <div>
                                        <span className="fact-label">Estimated price</span>
                                        <p className="fact-value strong">
                                            {formatCurrency(food.estimatedPrice)}
                                        </p>
                                    </div>
                                </div>

                                {food.notes && (
                                    <div className="entry-note">
                                        <strong>Notes:</strong> {food.notes}
                                    </div>
                                )}

                                <div className="entry-actions">
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline"
                                        onClick={() => openEdit(food)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        className="btn btn-sm btn-danger"
                                        onClick={() => setDeleteTarget(food)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                </>
            )}

            {modalOpen && (
                <Modal
                    title={editing ? "Edit food spot" : "Add a food spot"}
                    subtitle="A restaurant, café, street stall or a meal budget."
                    onClose={closeModal}
                >
                    <form className="modal-form" onSubmit={handleSubmit}>
                        {formError && <div className="error-banner">{formError}</div>}

                        <FormField label="Restaurant or food name">
                            <input
                                type="text"
                                placeholder="Beach Shack"
                                value={form.name}
                                onChange={updateField("name")}
                                required
                            />
                        </FormField>

                        <div className="form-grid">
                            <FormField label="Location">
                                <input
                                    type="text"
                                    placeholder="Calangute Beach Road"
                                    value={form.location}
                                    onChange={updateField("location")}
                                />
                            </FormField>

                            <FormField label="Meal type">
                                <select
                                    value={form.mealType}
                                    onChange={updateField("mealType")}
                                >
                                    {mealTypes.map((meal) => (
                                        <option key={meal} value={meal}>
                                            {meal}
                                        </option>
                                    ))}
                                </select>
                            </FormField>
                        </div>

                        <FormField
                            label="Estimated price (₹)"
                            hint="Per person, if that's how you'd like to plan it."
                        >
                            <input
                                type="number"
                                min="0"
                                step="1"
                                placeholder="300"
                                value={form.estimatedPrice}
                                onChange={updateField("estimatedPrice")}
                            />
                        </FormField>

                        <FormField label="Notes">
                            <textarea
                                rows="3"
                                placeholder="Try the prawn curry. Cash only."
                                value={form.notes}
                                onChange={updateField("notes")}
                            />
                        </FormField>

                        <div className="modal-actions">
                            <button
                                type="button"
                                className="btn btn-ghost"
                                onClick={closeModal}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button type="submit" className="btn btn-primary" disabled={saving}>
                                {saving ? "Saving..." : editing ? "Save changes" : "Add food spot"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {deleteTarget && (
                <ConfirmDialog
                    title="Delete this food spot?"
                    message={`"${deleteTarget.name}" will be removed from this trip.`}
                    busy={deleting}
                    onConfirm={handleDelete}
                    onClose={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}

export default Food;
