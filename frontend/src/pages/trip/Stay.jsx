import { useState } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import { staysApi } from "../../api/client";
import ConfirmDialog from "../../components/ConfirmDialog";
import FormField from "../../components/FormField";
import { EmptyState, ErrorBanner, Loading } from "../../components/Feedback";
import Modal from "../../components/Modal";
import PageHeader from "../../components/PageHeader";
import useTripResource from "../../hooks/useTripResource";
import {
    formatCurrency,
    formatDate,
    getErrorMessage,
    getNights,
    toNumberOrNull
} from "../../utils/format";

const emptyForm = {
    name: "",
    location: "",
    pricePerNight: "",
    nights: "",
    checkInDate: "",
    checkOutDate: "",
    bookingInfo: "",
    notes: ""
};

function Stay() {
    const { id } = useParams();
    const { summary, refreshSummary } = useOutletContext();
    const { items, loading, error, reload } = useTripResource(staysApi, id);

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [actionError, setActionError] = useState("");

    const totalCost = items.reduce((sum, stay) => sum + Number(stay.total || 0), 0);

    const updateField = (field) => (event) =>
        setForm((current) => ({ ...current, [field]: event.target.value }));

    const openCreate = () => {
        setEditing(null);
        setForm(emptyForm);
        setFormError("");
        setModalOpen(true);
    };

    const openEdit = (stay) => {
        setEditing(stay);
        setForm({
            name: stay.name || "",
            location: stay.location || "",
            pricePerNight: stay.pricePerNight ?? "",
            nights: stay.nights ?? "",
            checkInDate: stay.checkInDate || "",
            checkOutDate: stay.checkOutDate || "",
            bookingInfo: stay.bookingInfo || "",
            notes: stay.notes || ""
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
            pricePerNight: toNumberOrNull(form.pricePerNight),
            nights: toNumberOrNull(form.nights),
            checkInDate: form.checkInDate || null,
            checkOutDate: form.checkOutDate || null,
            bookingInfo: form.bookingInfo.trim(),
            notes: form.notes.trim()
        };

        try {
            if (editing) {
                await staysApi.update(editing.id, payload);
            } else {
                await staysApi.create(id, payload);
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
            await staysApi.remove(deleteTarget.id);
            setDeleteTarget(null);
            await reload();
            await refreshSummary();
        } catch (requestError) {
            setActionError(getErrorMessage(requestError));
        } finally {
            setDeleting(false);
        }
    };

    const nights =
        Number(form.nights) || getNights(form.checkInDate, form.checkOutDate);
    const previewTotal = (Number(form.pricePerNight) || 0) * nights;

    return (
        <div>
            <PageHeader
                eyebrow={`${summary?.name || "TRIP"} · STAY`}
                title="Where you'll sleep"
                subtitle="Keep your accommodation options, prices and booking details together."
                actions={
                    <button type="button" className="btn btn-primary" onClick={openCreate}>
                        + Add accommodation
                    </button>
                }
            />

            {actionError && <ErrorBanner message={actionError} />}
            {error && <ErrorBanner message={error} onRetry={reload} />}
            {loading && <Loading label="Loading stays..." />}

            {!loading && !error && items.length === 0 && (
                <EmptyState
                    icon="🛏"
                    title="No accommodation added"
                    message="Add a hotel, homestay or guesthouse to keep check-in details handy."
                    actionLabel="Add accommodation"
                    onAction={openCreate}
                />
            )}

            {!loading && !error && items.length > 0 && (
                <>
                    <div className="metric-strip">
                        <div className="metric-card">
                            <span className="metric-label">Accommodation options</span>
                            <strong className="metric-value">{items.length}</strong>
                        </div>
                        <div className="metric-card">
                            <span className="metric-label">Total stay cost</span>
                            <strong className="metric-value">{formatCurrency(totalCost)}</strong>
                        </div>
                        <div className="metric-card">
                            <span className="metric-label">Nearest check-in</span>
                            <strong className="metric-value metric-value-sm">
                                {formatDate(
                                    [...items]
                                        .map((stay) => stay.checkInDate)
                                        .filter(Boolean)
                                        .sort()[0]
                                )}
                            </strong>
                        </div>
                    </div>

                    <div className="entry-grid">
                        {items.map((stay) => (
                            <article className="entry-card" key={stay.id}>
                                <div className="entry-card-header">
                                    <div>
                                        <h3 className="entry-title">{stay.name}</h3>
                                        <p className="entry-subtitle">
                                            📍 {stay.location || "Location not set"}
                                        </p>
                                    </div>

                                    <span className="badge badge-green">
                                        {stay.nights ?? getNights(stay.checkInDate, stay.checkOutDate)}{" "}
                                        nights
                                    </span>
                                </div>

                                <div className="entry-facts">
                                    <div>
                                        <span className="fact-label">Price per night</span>
                                        <p className="fact-value">
                                            {formatCurrency(stay.pricePerNight)}
                                        </p>
                                    </div>

                                    <div>
                                        <span className="fact-label">Total</span>
                                        <p className="fact-value strong">
                                            {formatCurrency(stay.total)}
                                        </p>
                                    </div>

                                    <div>
                                        <span className="fact-label">Check-in</span>
                                        <p className="fact-value">{formatDate(stay.checkInDate)}</p>
                                    </div>

                                    <div>
                                        <span className="fact-label">Check-out</span>
                                        <p className="fact-value">{formatDate(stay.checkOutDate)}</p>
                                    </div>
                                </div>

                                {stay.bookingInfo && (
                                    <div className="entry-note">
                                        <strong>Booking:</strong> {stay.bookingInfo}
                                    </div>
                                )}

                                {stay.notes && (
                                    <div className="entry-note">
                                        <strong>Notes:</strong> {stay.notes}
                                    </div>
                                )}

                                <div className="entry-actions">
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline"
                                        onClick={() => openEdit(stay)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        className="btn btn-sm btn-danger"
                                        onClick={() => setDeleteTarget(stay)}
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
                    title={editing ? "Edit accommodation" : "Add accommodation"}
                    subtitle="Add the booking details you want to remember."
                    onClose={closeModal}
                >
                    <form className="modal-form" onSubmit={handleSubmit}>
                        {formError && <div className="error-banner">{formError}</div>}

                        <FormField label="Hotel or accommodation name">
                            <input
                                type="text"
                                placeholder="Sea View Hotel"
                                value={form.name}
                                onChange={updateField("name")}
                                required
                            />
                        </FormField>

                        <FormField label="Location">
                            <input
                                type="text"
                                placeholder="Calangute, Goa"
                                value={form.location}
                                onChange={updateField("location")}
                            />
                        </FormField>

                        <div className="form-grid">
                            <FormField label="Price per night (₹)">
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    placeholder="3000"
                                    value={form.pricePerNight}
                                    onChange={updateField("pricePerNight")}
                                />
                            </FormField>

                            <FormField
                                label="Number of nights"
                                hint={
                                    nights > 0
                                        ? `Total: ${formatCurrency(previewTotal)}`
                                        : "Leave blank to use the dates."
                                }
                            >
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    placeholder="3"
                                    value={form.nights}
                                    onChange={updateField("nights")}
                                />
                            </FormField>
                        </div>

                        <div className="form-grid">
                            <FormField label="Check-in date">
                                <input
                                    type="date"
                                    value={form.checkInDate}
                                    onChange={updateField("checkInDate")}
                                />
                            </FormField>

                            <FormField label="Check-out date">
                                <input
                                    type="date"
                                    value={form.checkOutDate}
                                    min={form.checkInDate || undefined}
                                    onChange={updateField("checkOutDate")}
                                />
                            </FormField>
                        </div>

                        <FormField label="Booking information">
                            <input
                                type="text"
                                placeholder="Booking ID, confirmation number, check-in time..."
                                value={form.bookingInfo}
                                onChange={updateField("bookingInfo")}
                            />
                        </FormField>

                        <FormField label="Additional notes">
                            <textarea
                                rows="3"
                                placeholder="Check-in at 2 PM. Breakfast included."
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
                                {saving ? "Saving..." : editing ? "Save changes" : "Add stay"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {deleteTarget && (
                <ConfirmDialog
                    title="Delete this stay?"
                    message={`"${deleteTarget.name}" will be removed from this trip.`}
                    busy={deleting}
                    onConfirm={handleDelete}
                    onClose={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}

export default Stay;
