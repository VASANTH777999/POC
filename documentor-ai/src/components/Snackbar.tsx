import React, { useState, useEffect } from "react";

const Snackbar = ({ message, show, onClose, delay = 3000 }: any) => {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onClose();
      }, delay);

      return () => clearTimeout(timer);
    }
  }, [show, delay, onClose]);

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      style={{
        position: "fixed",
        top: "1rem", // Changed from bottom to top
        right: "1rem", // Right stays the same
        zIndex: 1080,
      }}
    >
      <div
        className={`toast ${show ? "show" : "hide"}`}
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        data-delay={delay}
        style={{ minWidth: "250px" }}
      >
        <div className="toast-header">
          <strong className="mr-auto">Notification</strong>
          <button
            type="button"
            className="ml-2 mb-1 close"
            onClick={onClose}
            aria-label="Close"
          >
            <span aria-hidden="true">&times;</span>
          </button>
        </div>
        <div className="toast-body">{message}</div>
      </div>
    </div>
  );
};

export default Snackbar;
