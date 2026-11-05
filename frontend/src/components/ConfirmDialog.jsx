import Modal from "./Modal";

export default function ConfirmDialog({
    title,
    message,
    confirmLabel = "Delete",
    busy = false,
    onConfirm,
    onClose
}) {
    return (
        <Modal title={title} onClose={onClose}>
            <p className="confirm-message">{message}</p>

            <div className="modal-actions">
                <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={onClose}
                    disabled={busy}
                >
                    Cancel
                </button>

                <button
                    type="button"
                    className="btn btn-danger"
                    onClick={onConfirm}
                    disabled={busy}
                >
                    {busy ? "Deleting..." : confirmLabel}
                </button>
            </div>
        </Modal>
    );
}
