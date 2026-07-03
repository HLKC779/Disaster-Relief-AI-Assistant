
import React from 'react';
import { translations, Language } from '../translations';

interface AboutPageProps {
  onBack: () => void;
  language: Language;
}

/**
 * Component to display information about the Disaster Relief AI Assistant.
 */
const AboutPage: React.FC<AboutPageProps> = ({ onBack, language }) => {
  const t = translations[language];

  return (
    <div className="flex flex-col h-full w-full p-4 bg-white overflow-y-auto">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-6 text-center" role="heading" aria-level={1}>
        {t.aboutTitle}
      </h1>

      <section className="mb-8" role="region" aria-labelledby="purpose-heading">
        <h2 id="purpose-heading" className="text-2xl font-semibold text-gray-800 mb-3" role="heading" aria-level={2}>
          {t.purposeTitle}
        </h2>
        <p className="text-gray-700 leading-relaxed">
          {t.purposeText}
        </p>
      </section>

      <section className="mb-8" role="region" aria-labelledby="features-heading">
        <h2 id="features-heading" className="text-2xl font-semibold text-gray-800 mb-3" role="heading" aria-level={2}>
          {t.featuresTitle}
        </h2>
        <ul className="list-disc pl-6 space-y-2 text-gray-700" role="list">
          {t.featuresList.map((feature, index) => (
            <li key={index} role="listitem">{feature}</li>
          ))}
        </ul>
      </section>

      <section className="mb-8" role="region" aria-labelledby="help-heading">
        <h2 id="help-heading" className="text-2xl font-semibold text-gray-800 mb-3" role="heading" aria-level={2}>
          {t.helpTitle}
        </h2>
        <p className="text-gray-700 leading-relaxed">
          {t.helpText}
        </p>
        <ul className="list-disc pl-6 space-y-2 text-gray-700" role="list">
           {t.helpList.map((item, index) => (
            <li key={index} role="listitem">{item}</li>
          ))}
        </ul>
      </section>

      <section className="mb-8" role="region" aria-labelledby="data-sources-heading">
        <h2 id="data-sources-heading" className="text-2xl font-semibold text-gray-800 mb-3" role="heading" aria-level={2}>
          {t.dataSourcesTitle}
        </h2>
        <p className="text-gray-700 leading-relaxed">
          {t.dataSourcesText}
        </p>
      </section>

      <section className="mb-8" role="region" aria-labelledby="privacy-heading">
        <h2 id="privacy-heading" className="text-2xl font-semibold text-gray-800 mb-3" role="heading" aria-level={2}>
          {t.privacyTitle}
        </h2>
        <ul className="list-disc pl-6 space-y-2 text-gray-700" role="list">
          {t.privacyList.map((item, index) => (
            <li key={index} role="listitem">{item}</li>
          ))}
        </ul>
      </section>

      <div className="mt-auto pt-6 border-t border-gray-200 text-center">
        <button
          onClick={onBack}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition duration-300 ease-in-out"
        >
          {t.backToApp}
        </button>
      </div>
    </div>
  );
};

export default AboutPage;
