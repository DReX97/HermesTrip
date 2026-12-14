import { useEffect, useRef } from 'react';

// Reusable confirmation dialog
function ConfirmDialog({
    title,
    message,
    confirmLabel,
    onConfirm,
    onCancel,
    busy
}) {
    const dialogRef = useRef(null);

    // Open the dialog when the component mounts
    useEffect(() => {
        const dialog = dialogRef.current;

        dialog.showModal();

        return () => dialog.close();
    }, []);

    return (
        <dialog
            ref={dialogRef}
            className="confirm-dialog"
            aria-labelledby="dialog-title"
            aria-describedby="dialog-message"
            onCancel={event => {
                event.preventDefault();

                if (!busy) {
                    onCancel();
                }
            }}
        >
            <p className="section-label danger-text">
                Confirm Deletion
            </p>

            <h2 id="dialog-title">{title}</h2>

            <p id="dialog-message" className="muted-text">
                {message}
            </p>

            <hr />

            <div className="d-flex justify-content-end gap-2">
                <button
                    className="btn btn-outline-light"
                    onClick={onCancel}
                    disabled={busy}
                >
                    Cancel
                </button>

                <button
                    className="btn btn-danger cut-sm"
                    onClick={onConfirm}
                    disabled={busy}
                >
                    {busy ? 'Deleting...' : confirmLabel}
                </button>
            </div>
        </dialog>
    );
}

export default ConfirmDialog;
