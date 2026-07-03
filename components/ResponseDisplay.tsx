import React from 'react';

interface ResponseDisplayProps {
  content: string;
}

/**
 * Component to display raw text content from the AI, preserving whitespace.
 */
const ResponseDisplay: React.FC<ResponseDisplayProps> = ({ content }) => {
  return (
    <div className="bg-gray-50 p-4 rounded-md border border-gray-200 text-gray-800 whitespace-pre-wrap shadow-sm">
      {content}
    </div>
  );
};

export default ResponseDisplay;