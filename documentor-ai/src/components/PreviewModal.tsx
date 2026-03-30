import React from 'react';
import '../styles/preview-modal.css';
import CloseIcon from '@mui/icons-material/Close';

interface PreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    originalHtml: string;
    editedHtml: string;
}

const PreviewModal: React.FC<PreviewModalProps> = ({ isOpen, onClose, originalHtml, editedHtml }) => {
    if (!isOpen) return null;

    return (
        <div className="preview-modal-overlay" onClick={onClose}>
            <div className="preview-modal-container" onClick={(e) => e.stopPropagation()}>
                <div className="preview-modal-header">
                    <h2>Document Comparison</h2>
                    <button className="preview-modal-close" onClick={onClose} title="Close">
                        <CloseIcon />
                    </button>
                </div>

                <div className="preview-modal-content">
                    <div className="preview-panel preview-panel-left">
                        <div className="preview-panel-header">
                            <h3>Original Document</h3>
                        </div>
                        <div className="preview-panel-body" dangerouslySetInnerHTML={{ __html: originalHtml }} />
                    </div>

                    <div className="preview-divider"></div>

                    <div className="preview-panel preview-panel-right">
                        <div className="preview-panel-header">
                            <h3>Edited Document</h3>
                        </div>
                        <div className="preview-panel-body" dangerouslySetInnerHTML={{ __html: editedHtml }} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PreviewModal;
