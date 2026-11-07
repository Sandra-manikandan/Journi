import { useState } from "react";
import { Link, useOutletContext, useParams } from "react-router-dom";
import { journalApi } from "../../api/client";
import ConfirmDialog from "../../components/ConfirmDialog";
import FormField from "../../components/FormField";
import { EmptyState, ErrorBanner, Loading } from "../../components/Feedback";
import Modal from "../../components/Modal";
import useTripResource from "../../hooks/useTripResource";
import { formatDate, getErrorMessage } from "../../utils/format";

function todayString() {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${today.getFullYear()}-${month}-${day}`;
}

function emptyForm() {
    return {
        entryDate: todayString(),
        title: "",
        content: ""
    };
}

function Journal() {
    const { id } = useParams();
    const { summary, refreshSummary } = useOutletContext();
    const { items, loading, error, reload } = useTripResource(journalApi, id);

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [actionError, setActionError] = useState("");

    const updateField = (field) => (event) =>
        setForm((current) => ({ ...current, [field]: event.target.value }));

    const openCreate = () => {
        setEditing(null);
        setForm(emptyForm());
        setFormError("");
        setModalOpen(true);
    };

    const openEdit = (entry) => {
        setEditing(entry);
        setForm({
            entryDate: entry.entryDate || todayString(),
            title: entry.title || "",
            content: entry.content || ""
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

        if (!form.entryDate) {
            setFormError("Choose a date for this entry.");
            setSaving(false);
            return;
        }

        if (!form.title.trim()) {
            setFormError("Give this journal entry a title.");
            setSaving(false);
            return;
        }

        if (!form.content.trim()) {
            setFormError("Write something in your journal.");
            setSaving(false);
            return;
        }

        const payload = {
            entryDate: form.entryDate,
            title: form.title.trim(),
            content: form.content.trim()
        };

        try {
            if (editing) {
                await journalApi.update(editing.id, payload);
            } else {
                await journalApi.create(id, payload);
            }

            await reload();
            await refreshSummary();
            setModalOpen(false);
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
            await journalApi.remove(deleteTarget.id);
            setDeleteTarget(null);
            await reload();
            await refreshSummary();
        } catch (requestError) {
            setActionError(getErrorMessage(requestError));
        } finally {
            setDeleting(false);
        }
    };

    if (!summary.successful) {
        return (
            <div className="journal-locked">
                <span className="journal-locked-icon" aria-hidden="true">📖</span>
                <h2>Your journal isn&apos;t open yet</h2>
                <p>
                    Mark this trip as a success on the Overview tab to unlock dated
                    diary entries, a satisfaction rating and a place to keep the story.
                </p>
                <Link to={`/trips/${id}`} className="btn btn-primary">
                    Go to trip overview
                </Link>
            </div>
        );
    }

    const sortedItems = [...items].sort((a, b) => {
        const byDate = (b.entryDate || "").localeCompare(a.entryDate || "");
        return byDate || b.id - a.id;
    });

    return (
        <div className="journal-page">
            <div className="journal-header">
                <div>
                    <p className="eyebrow">THE STORY OF THIS TRIP</p>
                    <h2>Travel journal</h2>
                    <p className="journal-subtitle">
                        {sortedItems.length}{" "}
                        {sortedItems.length === 1 ? "entry" : "entries"} from{" "}
                        {summary.destination}. Write down what you saw, ate, felt or
                        almost missed.
                    </p>
                </div>

                <button type="button" className="btn btn-primary" onClick={openCreate}>
                    + New entry
                </button>
            </div>

            {actionError && <ErrorBanner message={actionError} />}
            {error && <ErrorBanner message={error} onRetry={reload} />}
            {loading && <Loading label="Opening the journal..." />}

            {!loading && !error && sortedItems.length === 0 && (
                <EmptyState
                    icon="✍️"
                    title="The first page is blank"
                    message="Start with the moment you want to remember most — the first meal, the view, the people, or the journey there."
                    actionLabel="Write the first entry"
                    onAction={openCreate}
                />
            )}

            {!loading && !error && sortedItems.length > 0 && (
                <div className="journal-sheet">
                    {sortedItems.map((entry) => (
                        <article key={entry.id} className="journal-entry">
                            <p className="journal-entry-date">
                                {formatDate(entry.entryDate)}
                            </p>

                            <h3>{entry.title}</h3>

                            <p className="journal-entry-content">{entry.content}</p>

                            <div className="journal-actions">
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline"
                                    onClick={() => openEdit(entry)}
                                >
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-sm btn-danger"
                                    onClick={() => setDeleteTarget(entry)}
                                >
                                    Delete
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {modalOpen && (
                <Modal
                    title={editing ? "Edit journal entry" : "New journal entry"}
                    subtitle={`${summary.name} · ${summary.destination}`}
                    onClose={closeModal}
                    wide
                >
                    <form className="journal-form" onSubmit={handleSubmit}>
                        {formError && (
                            <div className="error-banner" role="alert">
                                {formError}
                            </div>
                        )}

                        <FormField label="Date">
                            <input
                                type="date"
                                value={form.entryDate}
                                onChange={updateField("entryDate")}
                                required
                            />
                        </FormField>

                        <FormField label="Entry title">
                            <input
                                type="text"
                                placeholder="The first morning by the sea"
                                value={form.title}
                                onChange={updateField("title")}
                                maxLength={120}
                                required
                            />
                        </FormField>

                        <FormField
                            label="Your story"
                            hint="Write it like a diary — there is no wrong way."
                        >
                            <textarea
                                className="journal-textarea"
                                rows="10"
                                placeholder="We woke up early and walked down to the beach..."
                                value={form.content}
                                onChange={updateField("content")}
                                required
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

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={saving}
                            >
                                {saving ? "Saving..." : editing ? "Save entry" : "Add entry"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {deleteTarget && (
                <ConfirmDialog
                    title="Delete this journal entry?"
                    message={`"${deleteTarget.title}" will be removed from this trip's journal.`}
                    confirmLabel="Delete entry"
                    busy={deleting}
                    onConfirm={handleDelete}
                    onClose={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}

export default Journal;
