import { useState } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import { expensesApi } from "../../api/client";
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

const categories = [
    "Stay",
    "Food",
    "Transport",
    "Places",
    "Shopping",
    "Activities",
    "Others"
];

const emptyForm = {
    category: "Stay",
    estimatedAmount: "",
    actualAmount: "",
    notes: ""
};

function Expenses() {
    const { id } = useParams();
    const { summary, refreshSummary } = useOutletContext();
    const { items, loading, error, reload } = useTripResource(expensesApi, id);

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [actionError, setActionError] = useState("");

    const budget = Number(summary?.budget || 0);
    const totalEstimated = items.reduce(
        (sum, item) => sum + Number(item.estimatedAmount || 0),
        0
    );
    const totalActual = items.reduce(
        (sum, item) => sum + Number(item.actualAmount || 0),
        0
    );
    const remaining = budget - totalActual;
    const percent = budget > 0 ? Math.min((totalActual / budget) * 100, 100) : 0;
    const overBudget = totalActual > budget;

    const updateField = (field) => (event) =>
        setForm((current) => ({ ...current, [field]: event.target.value }));

    const openCreate = () => {
        setEditing(null);
        setForm(emptyForm);
        setFormError("");
        setModalOpen(true);
    };

    const openEdit = (expense) => {
        setEditing(expense);
        setForm({
            category: expense.category || "Others",
            estimatedAmount: expense.estimatedAmount ?? "",
            actualAmount: expense.actualAmount ?? "",
            notes: expense.notes || ""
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
            category: form.category.trim(),
            estimatedAmount: toNumberOrNull(form.estimatedAmount),
            actualAmount: toNumberOrNull(form.actualAmount),
            notes: form.notes.trim()
        };

        try {
            if (editing) {
                await expensesApi.update(editing.id, payload);
            } else {
                await expensesApi.create(id, payload);
            }

            setModalOpen(false);
            await refreshEverything();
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
            await expensesApi.remove(deleteTarget.id);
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
                eyebrow={`${summary?.name || "TRIP"} · EXPENSES`}
                title="Trip budget"
                subtitle="Compare what you planned to spend with what you actually spent. Totals update automatically."
                actions={
                    <button type="button" className="btn btn-primary" onClick={openCreate}>
                        + Add expense
                    </button>
                }
            />

            {actionError && <ErrorBanner message={actionError} />}
            {error && <ErrorBanner message={error} onRetry={reload} />}
            {loading && <Loading label="Adding up your expenses..." />}

            {!loading && !error && (
                <>
                    <div className="expense-summary">
                        <div className="metric-card">
                            <span className="metric-label">Trip budget</span>
                            <strong className="metric-value">{formatCurrency(budget)}</strong>
                        </div>

                        <div className="metric-card">
                            <span className="metric-label">Estimated</span>
                            <strong className="metric-value">
                                {formatCurrency(totalEstimated)}
                            </strong>
                        </div>

                        <div className="metric-card">
                            <span className="metric-label">Actual</span>
                            <strong className="metric-value">
                                {formatCurrency(totalActual)}
                            </strong>
                        </div>

                        <div className={`metric-card${overBudget ? " danger" : " accent"}`}>
                            <span className="metric-label">
                                {overBudget ? "Over budget" : "Remaining"}
                            </span>
                            <strong className="metric-value">
                                {formatCurrency(Math.abs(remaining))}
                            </strong>
                        </div>
                    </div>

                    <div className="budget-progress expense-progress">
                        <div className="progress-label">
                            <span>Actual spending against budget</span>
                            <strong className={overBudget ? "text-danger" : ""}>
                                {budget > 0 ? `${Math.round(percent)}%` : "Set a trip budget"}
                            </strong>
                        </div>

                        <div className="progress-track">
                            <div
                                className={`progress-fill${overBudget ? " danger" : ""}`}
                                style={{ width: `${percent}%` }}
                            />
                        </div>
                    </div>

                    {items.length === 0 ? (
                        <EmptyState
                            icon="₹"
                            title="No expenses recorded"
                            message="Start with broad categories like stay, food and transport, then add actual costs as you go."
                            actionLabel="Add your first expense"
                            onAction={openCreate}
                        />
                    ) : (
                        <div className="table-wrap">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Category</th>
                                        <th className="num">Estimated</th>
                                        <th className="num">Actual</th>
                                        <th className="num">Difference</th>
                                        <th>Notes</th>
                                        <th className="actions-heading">Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {items.map((expense) => {
                                        const estimated = Number(expense.estimatedAmount || 0);
                                        const actual = Number(expense.actualAmount || 0);
                                        const difference = actual - estimated;

                                        return (
                                            <tr key={expense.id}>
                                                <td>
                                                    <strong>{expense.category}</strong>
                                                </td>
                                                <td className="num">
                                                    {formatCurrency(estimated)}
                                                </td>
                                                <td className="num">
                                                    {formatCurrency(actual)}
                                                </td>
                                                <td
                                                    className={`num ${
                                                        difference > 0
                                                            ? "text-danger"
                                                            : difference < 0
                                                              ? "text-success"
                                                              : ""
                                                    }`}
                                                >
                                                    {difference > 0 ? "+" : ""}
                                                    {formatCurrency(difference)}
                                                </td>
                                                <td className="notes-cell">
                                                    {expense.notes || "—"}
                                                </td>
                                                <td>
                                                    <div className="row-actions">
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline"
                                                            onClick={() => openEdit(expense)}
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-danger"
                                                            onClick={() => setDeleteTarget(expense)}
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>

                                <tfoot>
                                    <tr>
                                        <td>Total</td>
                                        <td className="num">{formatCurrency(totalEstimated)}</td>
                                        <td className="num">{formatCurrency(totalActual)}</td>
                                        <td
                                            className={`num ${
                                                totalActual > totalEstimated
                                                    ? "text-danger"
                                                    : "text-success"
                                            }`}
                                        >
                                            {totalActual - totalEstimated > 0 ? "+" : ""}
                                            {formatCurrency(totalActual - totalEstimated)}
                                        </td>
                                        <td colSpan="2" />
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    )}
                </>
            )}

            {modalOpen && (
                <Modal
                    title={editing ? "Edit expense" : "Add an expense"}
                    subtitle="Use estimated for planning and actual for what you really spent."
                    onClose={closeModal}
                >
                    <form className="modal-form" onSubmit={handleSubmit}>
                        {formError && <div className="error-banner">{formError}</div>}

                        <FormField label="Category">
                            <input
                                type="text"
                                list="expense-categories"
                                placeholder="Stay"
                                value={form.category}
                                onChange={updateField("category")}
                                required
                            />
                            <datalist id="expense-categories">
                                {categories.map((category) => (
                                    <option key={category} value={category} />
                                ))}
                            </datalist>
                        </FormField>

                        <div className="form-grid">
                            <FormField label="Estimated amount (₹)">
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    placeholder="9000"
                                    value={form.estimatedAmount}
                                    onChange={updateField("estimatedAmount")}
                                />
                            </FormField>

                            <FormField label="Actual amount (₹)">
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    placeholder="8500"
                                    value={form.actualAmount}
                                    onChange={updateField("actualAmount")}
                                />
                            </FormField>
                        </div>

                        <FormField label="Notes">
                            <textarea
                                rows="3"
                                placeholder="Paid in cash. Includes breakfast."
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
                                {saving ? "Saving..." : editing ? "Save changes" : "Add expense"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {deleteTarget && (
                <ConfirmDialog
                    title="Delete this expense?"
                    message={`The "${deleteTarget.category}" expense will be removed and totals will recalculate.`}
                    busy={deleting}
                    onConfirm={handleDelete}
                    onClose={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}

export default Expenses;
