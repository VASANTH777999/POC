import React from "react";
import "./LoadingSpinner.css";

interface LoadingSpinnerProps {
  content?: string;
  progress?: number;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ content = "", progress = 0 }) => {
  const percentageMatch = content.match(/(\d+(?:\.\d+)?)/);
  const contentPercentage = percentageMatch ? parseFloat(percentageMatch[0]) : null;
  const displayPercentage = progress !== 0 ? progress : (contentPercentage !== null ? contentPercentage : 0);

  return (
    <div className="loading-container">
      <div className="spinner-wrapper">
        <svg className="spinner-svg" viewBox="0 0 100 100">
          {/* Background Outer Ring */}
          <circle className="ring-outer" cx="50" cy="50" r="45" />

          {/* Inner Orange Ring */}
          <circle className="ring-inner" cx="50" cy="50" r="38" />

          {/* Animated Orbiting Arc */}
          <circle className="orbiting-arc" cx="50" cy="50" r="45" />
        </svg>
        <div className="spinner-content">
          <div className="percentage-value">
            {`${Math.round(displayPercentage)}%`}
            <div className="loading-label">Analyzing</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;