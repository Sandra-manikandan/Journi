import { useState } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import { transportApi } from "../../api/client";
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
    toNumberOrNull
} from "../../utils/format";

const transportTypes = [
    "Train",
    "Bus",
    "Flight",
    "Cab",
    "Auto",
    "Rental Scooter",
    "Fuel",
    "Ferry",
    "Other"
];

const emptyForm = {
    transportType: "Train",
    fromLocation: "",
    toLocation: "",
    ticketPrice: "",
    travelDate: "",
    bookingDetails: "",
    notes: ""
};

function Transport() {
    const { id } = useParams();
    const { summary, refreshSummary } = useOutletContext();
    const { items, loading, error, reload } = useTripResource(transportApi, id);

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [actionError, setActionError] = useState("");

    const totalCost = items.reduce(
        (sum, item) => sum + Number(item.ticketPrice || 0),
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

    const openEdit = (transport) => {
        setEditing(transport);
        setForm({
            transportType: transport.transportType || "Other",
            fromLocation: transport.fromLocation || "",
            toLocation: transport.toLocation || "",
            ticketPrice: transport.ticketPrice ?? "",
            travelDate: transport.travelDate || "",
            bookingDetails: transport.bookingDetails || "",
            notes: transport.notes || ""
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
            transportType: form.transportType,
            fromLocation: form.fromLocation.trim(),
            toLocation: form.toLocation.trim(),
            ticketPrice: toNumberOrNull(form.ticketPrice),
            travelDate: form.travelDate || null,
            bookingDetails: form.bookingDetails.trim(),
            notes: form.notes.trim()
        };

        try {
            if (editing) {
                await transportApi.update(editing.id, payload);
            } else {
                await transportApi.create(id, payload);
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
            await transportApi.remove(deleteTarget.id);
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
                eyebrow={`${summary?.name || "TRIP"} · TRANSPORT`}
                title="Getting around"
                subtitle="Keep tickets, routes, rental details and travel dates in one place."
                actions={
                    <button type="button" className="btn btn-primary" onClick={openCreate}>
                        + Add transport
                    </button>
                }
            />

            {actionError && <ErrorBanner message={actionError} />}
            {error && <ErrorBanner message={error} onRetry={reload} />}
            {loading && <Loading label="Loading transport plans..." />}

            {!loading && !error && items.length === 0 && (
                <EmptyState
                    icon="🚌"
                    title="No transport added"
                    message="Add trains, flights, cabs or scooter rentals so the route is easy to remember."
                    actionLabel="Add transport"
                    onAction={openCreate}
                />
            )}

            {!loading && !error && items.length > 0 && (
                <>
                    <div className="metric-strip">
                        <div className="metric-card">
                            <span className="metric-label">Transport entries</span>
                            <strong className="metric-value">{items.length}</strong>
                        </div>
                        <div className="metric-card">
                            <span className="metric-label">Total transport cost</span>
                            <strong className="metric-value">{formatCurrency(totalCost)}</strong>
                        </div>
                        <div className="metric-card">
                            <span className="metric-label">Next departure</span>
                            <strong className="metric-value metric-value-sm">
                                {formatDate(
                                    [...items]
                                        .map((item) => item.travelDate)
                                        .filter(Boolean)
                                        .sort()[0]
                                )}
                            </strong>
                        </div>
                    </div>

                    <div className="entry-grid">
                        {items.map((transport) => (
                            <article className="entry-card" key={transport.id}>
                                <div className="entry-card-header">
                                    <div>
                                        <h3 className="entry-title">
                                            {transport.transportType}
                                        </h3>
                                        <p className="entry-subtitle">
                                            {transport.fromLocation || "Start"} →{" "}
                                            {transport.toLocation || "Destination"}
                                        </p>
                                    </div>

                                    <span className="badge badge-blue">
                                        {formatCurrency(transport.ticketPrice)}
                                    </span>
                                </div>

                                <div className="entry-facts">
                                    <div>
                                        <span className="fact-label">From</span>
                                        <p className="fact-value">
                                            {transport.fromLocation || "Not set"}
                                        </p>
                                    </div>

                                    <div>
                                        <span className="fact-label">To</span>
                                        <p className="fact-value">
                                            {transport.toLocation || "Not set"}
                                        </p>
                                    </div>

                                    <div>
                                        <span className="fact-label">Travel date</span>
                                        <p className="fact-value">
                                            {formatDate(transport.travelDate)}
                                        </p>
                                    </div>

                                    <div>
                                        <span className="fact-label">Price</span>
                                        <p className="fact-value strong">
                                            {formatCurrency(transport.ticketPrice)}
                                        </p>
                                    </div>
                                </div>

                                {transport.bookingDetails && (
                                    <div className="entry-note">
                                        <strong>Booking:</strong> {transport.bookingDetails}
                                    </div>
                                )}

                                {transport.notes && (
                                    <div className="entry-note">
                                        <strong>Notes:</strong> {transport.notes}
                                    </div>
                                )}

                                <div className="entry-actions">
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline"
                                        onClick={() => openEdit(transport)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        className="btn btn-sm btn-danger"
                                        onClick={() => setDeleteTarget(transport)}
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
                    title={editing ? "Edit transport" : "Add transport"}
                    subtitle="Tickets, routes and rentals for this trip."
                    onClose={closeModal}
                >
                    <form className="modal-form" onSubmit={handleSubmit}>
                        {formError && <div className="error-banner">{formError}</div>}

                        <div className="form-grid">
                            <FormField label="Transport type">
                                <input
                                    type="text"
                                    list="transport-types"
                                    placeholder="Train"
                                    value={form.transportType}
                                    onChange={updateField("transportType")}
                                    required
                                />
                                <datalist id="transport-types">
                                    {transportTypes.map((type) => (
                                        <option key={type} value={type} />
                                    ))}
                                </datalist>
                            </FormField>

                            <FormField label="Ticket price (₹)">
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    placeholder="800"
                                    value={form.ticketPrice}
                                    onChange={updateField("ticketPrice")}
                                />
                            </FormField>
                        </div>

                        <div className="form-grid">
                            <FormField label="Starting location">
                                <input
                                    type="text"
                                    placeholder="Bangalore"
                                    value={form.fromLocation}
                                    onChange={updateField("fromLocation")}
                                />
                            </FormField>

                            <FormField label="Destination">
                                <input
                                    type="text"
                                    placeholder="Goa"
                                    value={form.toLocation}
                                    onChange={updateField("toLocation")}
                                />
                            </FormField>
                        </div>

                        <FormField label="Travel date">
                            <input
                                type="date"
                                value={form.travelDate}
                                onChange={updateField("travelDate")}
                            />
                        </FormField>

                        <FormField label="Booking details">
                            <input
                                type="text"
                                placeholder="PNR, seat number, rental contact..."
                                value={form.bookingDetails}
                                onChange={updateField("bookingDetails")}
                            />
                        </FormField>

                        <FormField label="Additional notes">
                            <textarea
                                rows="3"
                                placeholder="Scooter rental is ₹400 per day. Fuel extra."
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
                                {saving
                                    ? "Saving..."
                                    : editing
                                      ? "Save changes"
                                      : "Add transport"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {deleteTarget && (
                <ConfirmDialog
                    title="Delete this transport entry?"
                    message={`"${deleteTarget.transportType}" will be removed from this trip.`}
                    busy={deleting}
                    onConfirm={handleDelete}
                    onClose={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}

export default Transport;
