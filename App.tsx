
import React, { useState, useEffect, useCallback } from 'react';
import { generateReliefContent } from './services/geminiService';
import { GroundingChunk, UserLocation, MapMarker } from './types';
import LoadingSpinner from './components/LoadingSpinner';
import ResponseDisplay from './components/ResponseDisplay';
import SourceLinks from './components/SourceLinks';
import MapComponent from './components/MapComponent';
import AboutPage from './components/AboutPage';
import { translations, Language } from './translations';

/**
 * Regex to extract location name, category, latitude, and longitude from text.
 * Expected format: 'Location Name [Category] (Lat: X.XXXX, Lng: Y.YYYY)'
 */
const LOCATION_REGEX = /(?<name>[^(\n\[]+)\s*\[(?<category>[^\]]+)\]\s*\(Lat:\s*(?<latitude>-?\d+\.?\d*),\s*Lng:\s*(?<longitude>-?\d+\.?\d*)\)/g;

/**
 * Regex to extract severity level from AI response.
 * Expected format: 'Severity: [Low|Medium|High|Critical]'
 */
const SEVERITY_REGEX = /Severity:\s*(?<level>Low|Medium|High|Critical)/i;

const disasterTypesKeys = ['All', 'Flood', 'Hurricane', 'Earthquake', 'Wildfire', 'Blizzard', 'Tornado', 'Tsunami', 'Drought'] as const;

/**
 * Main application component for the Disaster Relief AI Assistant.
 */
function App() {
  const [language, setLanguage] = useState<Language>('en');
  const t = translations[language];

  const [prompt, setPrompt] = useState<string>('');
  const [responseText, setResponseText] = useState<string>('');
  const [groundingChunks, setGroundingChunks] = useState<GroundingChunk[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<UserLocation | undefined>(undefined);
  const [locationPermissionGranted, setLocationPermissionGranted] = useState<boolean>(false);
  const [mapMarkers, setMapMarkers] = useState<MapMarker[]>([]);
  const [filterText, setFilterText] = useState<string>('');
  const [notificationPermissionStatus, setNotificationPermissionStatus] = useState<NotificationPermission>('default');
  const [disasterType, setDisasterType] = useState<string>('All');
  const [showAboutPage, setShowAboutPage] = useState<boolean>(false);
  const [severityLevel, setSeverityLevel] = useState<string | null>(null);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  
  // Drawing Feature States
  const [isDrawingMode, setIsDrawingMode] = useState<boolean>(false);
  const [drawnRegionCoords, setDrawnRegionCoords] = useState<{ lat: number, lng: number }[] | null>(null);

  const getUserGeolocation = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setLocationPermissionGranted(true);
        },
        (err) => {
          console.error("Error getting geolocation:", err);
          // Only show error if user explicitly triggered it, or rely on UI message
          setLocationPermissionGranted(false);
          setUserLocation(undefined);
        }
      );
    } else {
      setLocationPermissionGranted(false);
      setUserLocation(undefined);
    }
  }, []);

  const handleRequestNotificationPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      setError("This browser does not support notifications.");
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      setNotificationPermissionStatus(permission);
    } catch (err) {
      console.error("Error requesting notification permission:", err);
      setError("Failed to request notification permission.");
    }
  }, []);

  useEffect(() => {
    getUserGeolocation();
    const storedHistory = localStorage.getItem('disasterReliefSearchHistory');
    if (storedHistory) {
      try {
        setSearchHistory(JSON.parse(storedHistory));
      } catch (e) {
        console.error("Failed to parse search history from localStorage", e);
        setSearchHistory([]);
      }
    }
  }, [getUserGeolocation]);

  useEffect(() => {
    if ('Notification' in window) {
      setNotificationPermissionStatus(Notification.permission);
    }
  }, []);

  const extractMapMarkers = (text: string): MapMarker[] => {
    const markers: MapMarker[] = [];
    let match;
    let idCounter = 0;
    LOCATION_REGEX.lastIndex = 0; 
    while ((match = LOCATION_REGEX.exec(text)) !== null) {
      const { name, category, latitude, longitude } = match.groups as { [key: string]: string };
      const sanitizedCategory: 'hospital' | 'shelter' | 'alert' | 'general' = 
        (category?.toLowerCase() === 'hospital') ? 'hospital' :
        (category?.toLowerCase() === 'shelter') ? 'shelter' :
        (category?.toLowerCase() === 'alert' || category?.toLowerCase() === 'danger') ? 'alert' :
        'general';

      markers.push({
        id: `marker-${idCounter++}`,
        name: name.trim(),
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        description: `Identified location: ${name.trim()} (${sanitizedCategory})`,
        category: sanitizedCategory,
      });
    }
    return markers;
  };

  const extractSeverityLevel = (text: string): string | null => {
    const match = text.match(SEVERITY_REGEX);
    return match?.groups?.level || null;
  };

  const handleGenerate = async (useDrawnRegion: boolean = false) => {
    if (!useDrawnRegion && !prompt.trim()) {
      setError("Please enter a disaster scenario.");
      return;
    }

    setLoading(true);
    setError(null);
    setResponseText('');
    setGroundingChunks([]);
    setMapMarkers([]);
    setFilterText('');
    setSeverityLevel(null);
    
    // If analyzing a specific region, we disable drawing mode
    if (useDrawnRegion) {
        setIsDrawingMode(false);
    }

    if (prompt.trim() && !searchHistory.includes(prompt.trim()) && !useDrawnRegion) {
        const newHistory = [prompt.trim(), ...searchHistory.slice(0, 4)];
        setSearchHistory(newHistory);
        localStorage.setItem('disasterReliefSearchHistory', JSON.stringify(newHistory));
    }

    try {
      let typeContext = '';
      if (disasterType !== 'All') {
        typeContext = `The disaster is specifically a ${disasterType} event.`;
      }
      
      // The prompt text is sent to Gemini, the response language is controlled by the 'language' param in geminiService
      let geminiPrompt = `Analyze the following disaster description and determine its severity level. Then, based on the disaster description: "${prompt || 'Analyze the selected area for any reported disaster incidents'}". ${typeContext} Find recent news, social media reports, and critical locations. Summarize the situation, identify key affected locations including their names, categories, and precise latitude/longitude coordinates. List potential individuals or groups in need. Prioritize areas based on severity and urgency. Include URLs from search results and maps.`;

      const result = await generateReliefContent({
        prompt: geminiPrompt,
        userLocation: userLocation,
        language: language,
        regionCoordinates: useDrawnRegion && drawnRegionCoords ? drawnRegionCoords : undefined,
      });
      setResponseText(result.text);
      setGroundingChunks(result.groundingChunks);
      setSeverityLevel(extractSeverityLevel(result.text));
      setMapMarkers(extractMapMarkers(result.text));

    } catch (err: any) {
      console.error("Failed to generate relief data:", err);
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const exportMapMarkersAsGeoJSON = useCallback(() => {
    if (mapMarkers.length === 0) {
      alert("No map markers to export.");
      return;
    }

    const geoJsonFeatures = mapMarkers.map(marker => ({
      type: "Feature",
      geometry: {
        type: "Point",
        coordinates: [marker.longitude, marker.latitude],
      },
      properties: {
        id: marker.id,
        name: marker.name,
        description: marker.description,
        category: marker.category,
      },
    }));

    const geoJson: GeoJSON.FeatureCollection = {
      type: "FeatureCollection",
      features: geoJsonFeatures,
    };

    const geoJsonString = JSON.stringify(geoJson, null, 2);
    const blob = new Blob([geoJsonString], { type: "application/geo+json" });
    const href = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = href;
    link.download = 'disaster_relief_markers.geojson';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(href);
  }, [mapMarkers]);

  const handleClearAll = useCallback(() => {
    setResponseText('');
    setGroundingChunks([]);
    setMapMarkers([]);
    setFilterText('');
    setError(null);
    setSeverityLevel(null);
    setDrawnRegionCoords(null);
    setIsDrawingMode(false);
  }, []);

  const handleSelectHistoryItem = useCallback((historyPrompt: string) => {
    setPrompt(historyPrompt);
  }, []);

  const handleClearHistory = useCallback(() => {
    setSearchHistory([]);
    localStorage.removeItem('disasterReliefSearchHistory');
  }, []);

  const handleRegionDrawn = useCallback((coords: { lat: number; lng: number }[]) => {
      setDrawnRegionCoords(coords);
  }, []);

  const handleToggleDrawing = () => {
      setIsDrawingMode(!isDrawingMode);
      if (!isDrawingMode) {
          // If turning on, maybe clear previous region?
          setDrawnRegionCoords(null);
      }
  };

  const getSeverityBadgeClasses = (level: string | null) => {
    switch ((level || '').toLowerCase()) {
      case 'low': return 'bg-green-500 text-white';
      case 'medium': return 'bg-yellow-400 text-gray-900';
      case 'high': return 'bg-orange-500 text-white';
      case 'critical': return 'bg-red-600 text-white';
      default: return 'bg-gray-400 text-white';
    }
  };

  // Translate the severity level string for display
  const getTranslatedSeverity = (level: string | null) => {
    if (!level) return '';
    const key = level as keyof typeof t.severityLevels;
    return t.severityLevels[key] || level;
  };

  if (showAboutPage) {
    return <AboutPage onBack={() => setShowAboutPage(false)} language={language} />;
  }

  return (
    <div className="flex flex-col h-full w-full max-w-4xl mx-auto bg-white shadow-lg rounded-lg p-6 md:p-8 overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 flex-grow pr-4">{t.title}</h1>
        <div className="flex items-center space-x-2">
          <div className="flex bg-gray-200 rounded-lg p-1">
             <button 
                onClick={() => setLanguage('en')} 
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${language === 'en' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
             >
               EN
             </button>
             <button 
                onClick={() => setLanguage('vi')} 
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${language === 'vi' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
             >
               VN
             </button>
          </div>
          <button
            onClick={() => setShowAboutPage(true)}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-lg text-sm transition duration-300"
          >
            {t.about}
          </button>
        </div>
      </div>

      {searchHistory.length > 0 && (
          <div className="mb-6 p-4 bg-blue-50 rounded-md border border-blue-200" role="region">
              <h3 className="text-lg font-semibold text-blue-800 mb-3 flex items-center">
                  {t.searchHistory}
                  <button
                      onClick={handleClearHistory}
                      className="ml-2 text-red-500 hover:text-red-700 text-sm font-normal rounded-md px-1 py-0.5"
                  >
                      {t.clearHistory}
                  </button>
              </h3>
              <ul className="list-disc pl-5 space-y-2">
                  {searchHistory.map((histPrompt, index) => (
                      <li key={index} className="text-sm text-blue-700 hover:text-blue-900 cursor-pointer">
                          <button
                              onClick={() => handleSelectHistoryItem(histPrompt)}
                              className="text-left w-full hover:underline"
                          >
                              {histPrompt.length > 100 ? histPrompt.substring(0, 97) + '...' : histPrompt}
                          </button>
                      </li>
                  ))}
              </ul>
          </div>
      )}

      <div className="mb-4">
        <label htmlFor="disaster-type" className="block text-gray-700 text-sm font-bold mb-2">
          {t.disasterTypeLabel}
        </label>
        <select
          id="disaster-type"
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={disasterType}
          onChange={(e) => setDisasterType(e.target.value)}
          disabled={loading}
        >
          {disasterTypesKeys.map((key) => (
            <option key={key} value={key}>
              {t.disasterTypes[key]}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-6">
        <label htmlFor="disaster-prompt" className="block text-gray-700 text-sm font-bold mb-2">
          {t.describeLabel}
        </label>
        <textarea
          id="disaster-prompt"
          className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 h-32 resize-y"
          placeholder={t.describePlaceholder}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={5}
          disabled={loading}
        ></textarea>
      </div>

      {!locationPermissionGranted && (
        <p className="text-yellow-700 bg-yellow-100 border-l-4 border-yellow-500 p-3 mb-4 rounded-md text-sm">
          <strong className="font-bold">{t.geoInfo.split(':')[0]}:</strong> {t.geoInfo.split(':')[1]}
        </p>
      )}

      {/* Map and Drawing Controls Section */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg font-semibold text-gray-800">{t.affectedAreas}</h3>
            <div className="flex space-x-2">
                <button
                    onClick={handleToggleDrawing}
                    className={`text-sm font-bold py-1 px-3 rounded-lg transition duration-300 ${isDrawingMode ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
                    disabled={loading}
                >
                    {isDrawingMode ? t.disableDrawing : t.enableDrawing}
                </button>
            </div>
        </div>
        
        {isDrawingMode && (
             <p className="text-sm text-indigo-700 bg-indigo-50 p-2 rounded mb-2 border border-indigo-200">
                 {t.drawingHint}
             </p>
        )}

        <div className="mb-4">
            <MapComponent
                markers={mapMarkers}
                centerLat={userLocation?.latitude}
                centerLng={userLocation?.longitude}
                filterText={filterText}
                notificationPermissionStatus={notificationPermissionStatus}
                language={language}
                enableDrawing={isDrawingMode}
                onRegionDrawn={handleRegionDrawn}
                onClearDrawing={() => setDrawnRegionCoords(null)}
            />
        </div>
        
        {/* Contextual Analysis Button for Drawn Area */}
        {drawnRegionCoords && (
            <div className="flex items-center justify-between bg-indigo-50 p-3 rounded-lg border border-indigo-200 mb-4 animate-pulse">
                <span className="text-indigo-800 font-medium text-sm">{t.areaSelected}</span>
                <button 
                    onClick={() => handleGenerate(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg text-sm shadow-md"
                    disabled={loading}
                >
                    {t.analyzeArea}
                </button>
            </div>
        )}

        {/* Filter Inputs */}
        {mapMarkers.length > 0 && (
            <div className="mb-4">
            <label htmlFor="marker-filter" className="block text-gray-700 text-sm font-bold mb-2">
                {t.filterMapLabel}
            </label>
            <input
                id="marker-filter"
                type="text"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={t.filterPlaceholder}
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
            />
            <p className="text-xs text-gray-500 mt-1">{t.filterHelp}</p>
            </div>
        )}
      </div>

      <div className="mb-6 p-4 bg-gray-50 rounded-md border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">{t.notificationSettings}</h3>
        <p className="text-gray-600 text-sm mb-3">
          {t.notificationDesc}
        </p>

        {notificationPermissionStatus === 'default' && (
          <>
            <p className="text-blue-700 text-sm mb-3">
              {t.statusPending}
            </p>
            <button
              onClick={handleRequestNotificationPermission}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg text-sm transition duration-300"
            >
              {t.enableNotifications}
            </button>
          </>
        )}
        {notificationPermissionStatus === 'granted' && (
          <p className="text-green-700 text-sm">
            {t.statusGranted}
          </p>
        )}
        {notificationPermissionStatus === 'denied' && (
          <p className="text-red-700 text-sm">
            {t.statusDenied}
          </p>
        )}
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4 text-sm" role="alert">
          <strong className="font-bold">{t.error} </strong>
          <span className="block sm:inline ml-2">{error}</span>
        </div>
      )}

      <button
        onClick={() => handleGenerate(false)}
        className="sticky bottom-4 mx-auto w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        disabled={loading || (!prompt.trim() && !drawnRegionCoords)}
      >
        {loading ? t.generating : t.getReliefData}
      </button>

      {loading && <LoadingSpinner />}

      {responseText && (
        <div className="mt-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center flex-wrap gap-2">
            {t.analysisTitle}
            {severityLevel && (
              <span 
                className={`px-3 py-1 text-sm font-bold rounded-full ${getSeverityBadgeClasses(severityLevel)}`}
              >
                {t.severity}: {getTranslatedSeverity(severityLevel)}
              </span>
            )}
          </h2>
          <ResponseDisplay content={responseText} />

          <div className="flex flex-col sm:flex-row gap-2 mt-4">
            <button
                onClick={exportMapMarkersAsGeoJSON}
                className="bg-gray-700 hover:bg-gray-800 text-white font-bold py-2 px-4 rounded-lg text-sm transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={mapMarkers.length === 0 || loading}
            >
                {t.exportGeoJSON}
            </button>
            <button
                onClick={handleClearAll}
                className="bg-gray-400 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-lg text-sm transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={(!responseText && !drawnRegionCoords) || loading}
            >
                {t.clearAll}
            </button>
            </div>

          <SourceLinks groundingChunks={groundingChunks} language={language} />
        </div>
      )}
    </div>
  );
}

export default App;