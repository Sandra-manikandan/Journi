import { useMemo, useState } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import { placesApi } from "../../api/client";
import ConfirmDialog from "../../components/ConfirmDialog";
import FormField from "../../components/FormField";
import { EmptyState, ErrorBanner, Loading } from "../../components/Feedback";
import Modal from "../../components/Modal";
import PageHeader from "../../components/PageHeader";
import useTripResource from "../../hooks/useTripResource";
import {
    formatEntryFee,
    getErrorMessage,
    toExternalUrl,
    toNumberOrNull
} from "../../utils/format";

const emptyForm = {
    name: "",
    location: "",
    entryFee: "",
    bestTime: "",
    openingHours: "",
    mapsLink: "",
    status: "PLANNED",
    notes: ""
};

const filters = [
    { value: "ALL", label: "All" },
    { value: "PLANNED", label: "Planned" },
    { value: "VISITED", label: "Visited" }
];

function Places() {
    const { id } = useParams();
    const { summary, refreshSummary } = useOutletContext();
    const { items, loading, error, reload } = useTripResource(placesApi, id);

    const [filter, setFilter] = useState("ALL");
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [actionError, setActionError] = useState("");

    const counts = useMemo(
        () => ({
            ALL: items.length,
            PLANNED: items.filter((place) => place.status !== "VISITED").length,
            VISITED: items.filter((place) => place.status === "VISITED").length
        }),
        [items]
    );

    const visiblePlaces = useMemo(
        () =>
            filter === "ALL"
                ? items
                : items.filter((place) =>
                      filter === "VISITED"
                          ? place.status === "VISITED"
                          : place.status !== "VISITED"
                  ),
        [items, filter]
    );

    const totalEntryFees = items.reduce(
        (sum, place) => sum + Number(place.entryFee || 0),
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

    const openEdit = (place) => {
        setEditing(place);
        setForm({
            name: place.name || "",
            location: place.location || "",
            entryFee: place.entryFee ?? "",
            bestTime: place.bestTime || "",
            openingHours: place.openingHours || "",
            mapsLink: place.mapsLink || "",
            status: place.status || "PLANNED",
            notes: place.notes || ""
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
            entryFee: toNumberOrNull(form.entryFee),
            bestTime: form.bestTime.trim(),
            openingHours: form.openingHours.trim(),
            mapsLink: form.mapsLink.trim(),
            status: form.status,
            notes: form.notes.trim()
        };

        try {
            if (editing) {
                await placesApi.update(editing.id, payload);
            } else {
                await placesApi.create(id, payload);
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

    const toggleStatus = async (place) => {
        setActionError("");

        try {
            await placesApi.update(place.id, {
                ...place,
                status: place.status === "VISITED" ? "PLANNED" : "VISITED"
            });
            await reload();
            await refreshSummary();
        } catch (requestError) {
            setActionError(getErrorMessage(requestError));
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) {
            return;
        }

        setDeleting(true);
        setActionError("");

        try {
            await placesApi.remove(deleteTarget.id);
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
                eyebrow={`${summary?.name || "TRIP"} · PLACES`}
                title="Places to visit"
                subtitle="Collect landmarks, beaches and hidden corners — then tick them off as you go."
                actions={
                    <button type="button" className="btn btn-primary" onClick={openCreate}>
                        + Add a place
                    </button>
                }
            />

            {actionError && <ErrorBanner message={actionError} />}
            {error && <ErrorBanner message={error} onRetry={reload} />}
            {loading && <Loading label="Loading places..." />}

            {!loading && !error && items.length === 0 && (
                <EmptyState
                    icon="📍"
                    title="No places yet"
                    message="Add the sights you don't want to miss, along with timings and entry fees."
                    actionLabel="Add your first place"
                    onAction={openCreate}
                />
            )}

            {!loading && !error && items.length > 0 && (
                <>
                    <div className="metric-strip">
                        <div className="metric-card">
                            <span className="metric-label">Total places</span>
                            <strong className="metric-value">{items.length}</strong>
                        </div>
                        <div className="metric-card">
                            <span className="metric-label">Planned</span>
                            <strong className="metric-value">{counts.PLANNED}</strong>
                        </div>
                        <div className="metric-card">
                            <span className="metric-label">Visited</span>
                            <strong className="metric-value">{counts.VISITED}</strong>
                        </div>
                        <div className="metric-card">
                            <span className="metric-label">Entry fees</span>
                            <strong className="metric-value">
                                {totalEntryFees > 0 ? formatEntryFee(totalEntryFees) : "Free"}
                            </strong>
                        </div>
                    </div>

                    <div className="list-toolbar">
                        <div className="filter-tabs" role="tablist" aria-label="Filter places">
                            {filters.map((item) => (
                                <button
                                    key={item.value}
                                    type="button"
                                    role="tab"
                                    aria-selected={filter === item.value}
                                    className={`filter-tab${filter === item.value ? " active" : ""}`}
                                    onClick={() => setFilter(item.value)}
                                >
                                    {item.label} ({counts[item.value]})
                                </button>
                            ))}
                        </div>
                    </div>

                    {visiblePlaces.length === 0 ? (
                        <EmptyState
                            icon="🗺️"
                            title="Nothing in this list"
                            message="Try another filter to see your other places."
                            actionLabel="Show all places"
                            onAction={() => setFilter("ALL")}
                        />
                    ) : (
                        <div className="entry-grid">
                            {visiblePlaces.map((place) => {
                                const visited = place.status === "VISITED";

                                return (
                                    <article className="entry-card" key={place.id}>
                                        <div className="entry-card-header">
                                            <div>
                                                <h3 className="entry-title">{place.name}</h3>
                                                <p className="entry-subtitle">
                                                    📍 {place.location || "Location not set"}
                                                </p>
                                            </div>

                                            <span
                                                className={`badge ${
                                                    visited ? "badge-green" : "badge-amber"
                                                }`}
                                            >
                                                {visited ? "Visited" : "Planned"}
                                            </span>
                                        </div>

                                        <div className="entry-facts">
                                            <div>
                                                <span className="fact-label">Entry fee</span>
                                                <p className="fact-value">
                                                    {formatEntryFee(place.entryFee)}
                                                </p>
                                            </div>

                                            <div>
                                                <span className="fact-label">Best time</span>
                                                <p className="fact-value">
                                                    {place.bestTime || "Not set"}
                                                </p>
                                            </div>

                                            <div>
                                                <span className="fact-label">Opening hours</span>
                                                <p className="fact-value">
                                                    {place.openingHours || "Not set"}
                                                </p>
                                            </div>

                                            <div>
                                                <span className="fact-label">Maps</span>
                                                {place.mapsLink ? (
                                                    <a
                                                        href={toExternalUrl(place.mapsLink)}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="fact-link"
                                                    >
                                                        Open in Maps ↗
                                                    </a>
                                                ) : (
                                                    <p className="fact-value">Not added</p>
                                                )}
                                            </div>
                                        </div>

                                        {place.notes && (
                                            <div className="entry-note">
                                                <strong>Notes:</strong> {place.notes}
                                            </div>
                                        )}

                                        <div className="entry-actions">
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline"
                                                onClick={() => toggleStatus(place)}
                                            >
                                                {visited ? "Mark planned" : "Mark visited"}
                                            </button>

                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline"
                                                onClick={() => openEdit(place)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                className="btn btn-sm btn-danger"
                                                onClick={() => setDeleteTarget(place)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </>
            )}

            {modalOpen && (
                <Modal
                    title={editing ? "Edit place" : "Add a place"}
                    subtitle="Save the details you'll want while you're out exploring."
                    onClose={closeModal}
                >
                    <form className="modal-form" onSubmit={handleSubmit}>
                        {formError && <div className="error-banner">{formError}</div>}

                        <FormField label="Place name">
                            <input
                                type="text"
                                placeholder="Fort Aguada"
                                value={form.name}
                                onChange={updateField("name")}
                                required
                            />
                        </FormField>

                        <div className="form-grid">
                            <FormField label="Location">
                                <input
                                    type="text"
                                    placeholder="Sinquerim, Goa"
                                    value={form.location}
                                    onChange={updateField("location")}
                                />
                            </FormField>

                            <FormField label="Entry fee (₹)">
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    placeholder="50"
                                    value={form.entryFee}
                                    onChange={updateField("entryFee")}
                                />
                            </FormField>
                        </div>

                        <div className="form-grid">
                            <FormField label="Best time to visit">
                                <input
                                    type="text"
                                    placeholder="Morning"
                                    value={form.bestTime}
                                    onChange={updateField("bestTime")}
                                />
                            </FormField>

                            <FormField label="Opening hours">
                                <input
                                    type="text"
                                    placeholder="9:30 AM – 6:00 PM"
                                    value={form.openingHours}
                                    onChange={updateField("openingHours")}
                                />
                            </FormField>
                        </div>

                        <div className="form-grid">
                            <FormField label="Google Maps link">
                                <input
                                    type="text"
                                    placeholder="https://maps.google.com/..."
                                    value={form.mapsLink}
                                    onChange={updateField("mapsLink")}
                                />
                            </FormField>

                            <FormField label="Status">
                                <select value={form.status} onChange={updateField("status")}>
                                    <option value="PLANNED">Planned</option>
                                    <option value="VISITED">Visited</option>
                                </select>
                            </FormField>
                        </div>

                        <FormField label="Personal notes">
                            <textarea
                                rows="3"
                                placeholder="Carry water. Great view around sunset."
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
                                {saving ? "Saving..." : editing ? "Save changes" : "Add place"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {deleteTarget && (
                <ConfirmDialog
                    title="Delete this place?"
                    message={`"${deleteTarget.name}" will be removed from this trip.`}
                    busy={deleting}
                    onConfirm={handleDelete}
                    onClose={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}

export default Places;
