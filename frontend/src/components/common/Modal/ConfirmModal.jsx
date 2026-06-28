import "./ConfirmModal.css";
import { FiAlertTriangle } from "react-icons/fi";

function ConfirmModal({ 
    isOpen, 
    title = "Confirm Action", 
    message = "Are you sure you want to proceed?", 
    confirmText = "Confirm", 
    cancelText = "Cancel", 
    onConfirm, 
    onCancel 
}) {
    if (!isOpen) return null;

    return (
        <div className="confirm-modal-overlay fade-in" onClick={onCancel}>
            <div className="confirm-modal-content" onClick={e => e.stopPropagation()}>
                <div className="confirm-modal-header">
                    <FiAlertTriangle className="confirm-warn-icon" />
                    <h3>{title}</h3>
                </div>
                <div className="confirm-modal-body">
                    <p>{message}</p>
                </div>
                <div className="confirm-modal-actions">
                    <button onClick={onCancel} className="confirm-cancel-btn">
                        {cancelText}
                    </button>
                    <button onClick={onConfirm} className="confirm-submit-btn">
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmModal;
