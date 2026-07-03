import React from 'react';

/**
 * A spinning loading indicator component.
 */
const LoadingSpinner: React.FC = () => (
  <div className="flex justify-center items-center py-4" role="status" aria-live="polite" aria-label="Loading content">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
    <span className="sr-only">Loading...</span> {/* Visually hidden text for screen readers */}
  </div>
);

export default LoadingSpinner;