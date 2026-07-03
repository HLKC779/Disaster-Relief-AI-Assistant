
import React from 'react';
import { GroundingChunk } from '../types';
import { translations, Language } from '../translations';

interface SourceLinksProps {
  groundingChunks: GroundingChunk[];
  language?: Language;
}

/**
 * Component to display source links from Gemini API grounding chunks.
 */
const SourceLinks: React.FC<SourceLinksProps> = ({ groundingChunks, language = 'en' }) => {
  const t = translations[language];

  if (!groundingChunks || groundingChunks.length === 0) {
    return null;
  }

  return (
    <div className="mt-6 p-4 bg-blue-50 rounded-md shadow-inner">
      <h3 className="text-lg font-semibold text-blue-800 mb-3">{t.sources}:</h3>
      <ul className="list-disc pl-5 space-y-2">
        {groundingChunks.map((chunk, index) => {
          if (chunk.web) {
            return (
              <li key={`web-${index}`} className="text-sm text-blue-700">
                <a
                  href={chunk.web.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline font-medium"
                >
                  {chunk.web.title || chunk.web.uri}
                </a>
              </li>
            );
          }
          if (chunk.maps) {
            return (
              <li key={`maps-${index}`} className="text-sm text-blue-700">
                <a
                  href={chunk.maps.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline font-medium"
                >
                  {chunk.maps.title || `Map Location: ${chunk.maps.uri}`}
                </a>
                {chunk.maps.placeAnswerSources?.reviewSnippets?.length > 0 && (
                  <ul className="list-disc pl-5 mt-1 text-xs text-blue-600">
                    {chunk.maps.placeAnswerSources.reviewSnippets.map((snippet, sIndex) => (
                      <li key={`maps-review-${index}-${sIndex}`}>
                        Review: "{snippet.text}"
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          }
          return null;
        })}
      </ul>
    </div>
  );
};

export default SourceLinks;
