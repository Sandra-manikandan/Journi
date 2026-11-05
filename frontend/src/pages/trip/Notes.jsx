import { useMemo, useState } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import { notesApi } from "../../api/client";
import ConfirmDialog from "../../components/ConfirmDialog";
import FormField from "../../components/FormField";
import { EmptyState, ErrorBanner, Loading } from "../../components/Feedback";
import Modal from "../../components/Modal";
import PageHeader from "../../components/PageHeader";
import useTripResource from "../../hooks/useTripResource";
import { getErrorMessage } from "../../utils/format";

const emptyForm = {
    title: "",
    content: "",
    completed: false
};

function Notes() {
    const { id } = useParams();
    const { summary, refreshSummary } = useOutletContext();
    const { items, loading, error, reload } = useTripResource(notesApi, id);

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [actionError, setActionError] = useState("");

    const sortedNotes = useMemo(
        () =>
            [...items].sort(
                (first, second) =>
                    Number(first.completed) - Number(second.completed) ||
                    first.id - second.id
            ),
        [items]
    );

    const completedCount = items.filter((note) => note.completed).length;
    const percent =
        items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

    const openCreate = () => {
        setEditing(null);
        setForm(emptyForm);
        setFormError("");
        setModalOpen(true);
    };

    const openEdit = (note) => {
        setEditing(note);
        setForm({
            title: note.title || "",
            content: note.content || "",
            completed: Boolean(note.completed)
        });
        setFormError("");
        setModalOpen(true);
    };

    const closeModal = () => {
        if (!saving) {
            setModalOpen(false);
        }
    };

    const refreshEverything = async () => {
        await reload();
        await refreshSummary();
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setFormError("");

        const payload = {
            title: form.title.trim(),
            content: form.content.trim(),
            completed: form.completed
        };

        try {
            if (editing) {
                await notesApi.update(editing.id, payload);
            } else {
                await notesApi.create(id, payload);
            }

            setModalOpen(false);
            await refreshEverything();
        } catch (requestError) {
            setFormError(getErrorMessage(requestError));
        } finally {
            setSaving(false);
        }
    };

    const toggleNote = async (note) => {
        setActionError("");

        try {
            await notesApi.update(note.id, {
                ...note,
                completed: !note.completed
            });
            await refreshEverything();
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
            await notesApi.remove(deleteTarget.id);
            setDeleteTarget(null);
            await refreshEverything();
        } catch (requestError) {
            setActionError(getErrorMessage(requestError));
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div>
            <PageHeader
                eyebrow={`${summary?.name || "TRIP"} · NOTES`}
                title="Trip notes"
                subtitle="A simple notepad for checklists, reminders and anything else worth remembering."
                actions={
                    <button type="button" className="btn btn-primary" onClick={openCreate}>
                        + Add note
                    </button>
                }
            />

            {actionError && <ErrorBanner message={actionError} />}
            {error && <ErrorBanner message={error} onRetry={reload} />}
            {loading && <Loading label="Loading notes..." />}

            {!loading && !error && items.length === 0 && (
                <EmptyState
                    icon="✎"
                    title="No notes yet"
                    message="Start a checklist for bookings, documents and the little things you don't want to forget."
                    actionLabel="Add your first note"
                    onAction={openCreate}
                />
            )}

            {!loading && !error && items.length > 0 && (
                <>
                    <div className="notes-progress-card">
                        <div className="notes-progress-header">
                            <div>
                                <span className="metric-label">Checklist progress</span>
                                <strong className="notes-progress-value">
                                    {completedCount} of {items.length} done
                                </strong>
                            </div>

                            <span className="notes-progress-percent">{percent}%</span>
                        </div>

                        <div className="progress-track">
                            <div
                                className="progress-fill"
                                style={{ width: `${percent}%` }}
                            />
                        </div>
                    </div>

                    <div className="notes-grid">
                        {sortedNotes.map((note) => (
                            <article
                                className={`note-card${note.completed ? " completed" : ""}`}
                                key={note.id}
                            >
                                <label className="note-check-row">
                                    <input
                                        type="checkbox"
                                        className="checkbox"
                                        checked={Boolean(note.completed)}
                                        onChange={() => toggleNote(note)}
                                    />

                                    <span className="note-title">{note.title}</span>
                                </label>

                                {note.content && <p className="note-content">{note.content}</p>}

                                <div className="note-actions">
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline"
                                        onClick={() => openEdit(note)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        className="btn btn-sm btn-danger"
                                        onClick={() => setDeleteTarget(note)}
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
                    title={editing ? "Edit note" : "Add a note"}
                    subtitle="Use it as a checklist item or a longer reminder."
                    onClose={closeModal}
                >
                    <form className="modal-form" onSubmit={handleSubmit}>
                        {formError && <div className="error-banner">{formError}</div>}

                        <FormField label="Title">
                            <input
                                type="text"
                                placeholder="Book train tickets"
                                value={form.title}
                                onChange={(event) =>
                                    setForm((current) => ({
                                        ...current,
                                        title: event.target.value
                                    }))
                                }
                                required
                            />
                        </FormField>

                        <FormField label="Note">
                            <textarea
                                rows="5"
                                placeholder="Check IRCTC for the 6 AM train. Book two side-lower seats."
                                value={form.content}
                                onChange={(event) =>
                                    setForm((current) => ({
                                        ...current,
                                        content: event.target.value
                                    }))
                                }
                            />
                        </FormField>

                        <label className="checkbox-line">
                            <input
                                type="checkbox"
                                className="checkbox"
                                checked={form.completed}
                                onChange={(event) =>
                                    setForm((current) => ({
                                        ...current,
                                        completed: event.target.checked
                                    }))
                                }
                            />
                            Mark this note as completed
                        </label>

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
                                {saving ? "Saving..." : editing ? "Save changes" : "Add note"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {deleteTarget && (
                <ConfirmDialog
                    title="Delete this note?"
                    message={`"${deleteTarget.title}" will be permanently removed.`}
                    busy={deleting}
                    onConfirm={handleDelete}
                    onClose={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}

export default Notes;
