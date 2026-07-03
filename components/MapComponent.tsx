
import React, { useEffect, useRef, useState } from 'react';
import { MapMarker } from '../types';
import { translations, Language } from '../translations';

declare namespace google {
  namespace maps {
    class Map {
      constructor(mapDiv: HTMLElement, opts?: MapOptions);
      setCenter(latlng: LatLngLiteral): void;
      setZoom(zoom: number): void;
      getZoom(): number | undefined;
      fitBounds(bounds: LatLngBounds): void;
      panTo(latLng: LatLng | LatLngLiteral): void;
    }

    class Marker {
      constructor(opts?: MarkerOptions);
      setMap(map: Map | null): void;
      addListener(eventName: string, handler: Function): void;
      setIcon(icon: string | Icon | Symbol): void;
      setZIndex(zIndex: number): void;
      static MAX_ZINDEX: number;
      getPosition(): LatLng | null;
      getTitle(): string | undefined | null; // Added getTitle
    }

    interface Icon {
      url: string;
      scaledSize?: Size;
      anchor?: Point;
    }

    class Size {
      constructor(width: number, height: number);
    }
    class Point {
      constructor(x: number, y: number);
    }

    class InfoWindow {
      constructor(opts?: InfoWindowOptions);
      setContent(content: string | HTMLElement): void;
      open(map: Map | null, anchor?: Marker): void;
      close(): void;
    }

    class LatLngBounds {
      constructor(sw?: LatLngLiteral | LatLng, ne?: LatLngLiteral | LatLng);
      extend(latLng: LatLngLiteral | LatLng): void;
      isEmpty(): boolean;
      getNorthEast(): LatLng;
      getSouthWest(): LatLng;
    }

    interface LatLngLiteral {
      lat: number;
      lng: number;
    }

    interface LatLng {
      lat(): number;
      lng(): number;
    }

    interface MapOptions {
      center?: LatLngLiteral;
      zoom?: number;
      mapId?: string;
    }

    interface MarkerOptions {
      position?: LatLngLiteral;
      map?: Map;
      title?: string;
      icon?: string | Icon | Symbol;
      optimized?: boolean;
      zIndex?: number;
    }

    interface InfoWindowOptions {
      content?: string | HTMLElement;
    }

    namespace event {
      function addListener(instance: any, eventName: string, handler: Function): any;
    }

    // Drawing Library definitions
    namespace drawing {
      enum OverlayType {
        CIRCLE = 'circle',
        MARKER = 'marker',
        POLYGON = 'polygon',
        POLYLINE = 'polyline',
        RECTANGLE = 'rectangle',
      }

      interface DrawingManagerOptions {
        drawingMode?: OverlayType | null;
        drawingControl?: boolean;
        drawingControlOptions?: DrawingControlOptions;
        map?: Map;
        polygonOptions?: any;
        rectangleOptions?: any;
      }

      interface DrawingControlOptions {
        position?: any;
        drawingModes?: OverlayType[];
      }

      class DrawingManager {
        constructor(options?: DrawingManagerOptions);
        setMap(map: Map | null): void;
        setDrawingMode(drawingMode: OverlayType | null): void;
        getDrawingMode(): OverlayType | null;
        setOptions(options: DrawingManagerOptions): void;
      }

      interface OverlayCompleteEvent {
        overlay: any;
        type: OverlayType;
      }
    }

    class MVCArray<T> {
        getArray(): T[];
    }
    
    // Partial definition for Polygon/Rectangle overlay objects
    interface Polygon {
        getPath(): MVCArray<LatLng>;
        setMap(map: Map | null): void;
    }
    
    interface Rectangle {
        getBounds(): LatLngBounds;
        setMap(map: Map | null): void;
    }
  }
}

declare class MarkerClusterer {
  constructor(options: MarkerClustererOptions);
  addMarker(marker: google.maps.Marker, nodraw?: boolean): void;
  addMarkers(markers: google.maps.Marker[], nodraw?: boolean): void;
  clearMarkers(): void;
  getClusters(): Cluster[];
}

interface MarkerClustererOptions {
  map: google.maps.Map;
  markers?: google.maps.Marker[];
  renderer?: ClusterRenderer;
  algorithm?: any;
}

interface Cluster {
  markers: google.maps.Marker[];
  position: google.maps.LatLngLiteral;
  count: number;
}

interface ClusterStats {
  count: number;
  index: number;
  text: string;
}

interface ClusterRenderer {
  render(cluster: Cluster, stats: ClusterStats): google.maps.Marker;
}

declare global {
  interface Window {
    google?: typeof google;
    MarkerClusterer?: typeof MarkerClusterer;
  }
}

interface MapComponentProps {
  markers: MapMarker[];
  centerLat?: number;
  centerLng?: number;
  filterText?: string;
  notificationPermissionStatus: NotificationPermission;
  language?: Language;
  enableDrawing?: boolean;
  onRegionDrawn?: (coords: { lat: number; lng: number }[]) => void;
  onClearDrawing?: () => void;
}

class CustomClusterRenderer implements ClusterRenderer {
  private map: google.maps.Map;
  private language: Language;

  constructor(map: google.maps.Map, language: Language = 'en') {
    this.map = map;
    this.language = language;
  }

  private getCategoryColor(category: string): string {
    switch (category) {
      case 'alert': return '#EF4444'; // Red
      case 'hospital': return '#3B82F6'; // Blue
      case 'shelter': return '#10B981'; // Green
      default: return '#6B7280'; // Gray
    }
  }

  private getCategoryFromMarkerTitle(title: string): string {
    // Extracts category from the marker title string: "Name - Desc (Category: Hospital)"
    // This is a heuristic based on the implementation in MapComponent
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes('hospital') || lowerTitle.includes(translations['en'].categories.hospital.toLowerCase()) || lowerTitle.includes(translations['vi'].categories.hospital.toLowerCase())) return 'hospital';
    if (lowerTitle.includes('alert') || lowerTitle.includes(translations['en'].categories.alert.toLowerCase()) || lowerTitle.includes(translations['vi'].categories.alert.toLowerCase())) return 'alert';
    if (lowerTitle.includes('shelter') || lowerTitle.includes(translations['en'].categories.shelter.toLowerCase()) || lowerTitle.includes(translations['vi'].categories.shelter.toLowerCase())) return 'shelter';
    return 'general';
  }

  private createPieChartSvg(counts: { [key: string]: number }, total: number, size: number): string {
    let svgContent = '';
    let cumulativePercent = 0;
    const center = size / 2;
    const radius = center;

    // Sort categories to ensure consistent order (Alerts usually on top/prominent)
    const categories = ['alert', 'hospital', 'shelter', 'general'];

    // If single category, draw a simple circle
    const activeCategories = categories.filter(c => (counts[c] || 0) > 0);
    if (activeCategories.length === 1) {
      const color = this.getCategoryColor(activeCategories[0]);
      svgContent = `<circle cx="${center}" cy="${center}" r="${radius}" fill="${color}" />`;
    } else {
        // Draw Pie Slices
        categories.forEach(category => {
          const count = counts[category] || 0;
          if (count > 0) {
            const percent = count / total;
            const startAngle = cumulativePercent * 2 * Math.PI;
            const endAngle = (cumulativePercent + percent) * 2 * Math.PI;

            // Calculate path coordinates
            const x1 = center + radius * Math.cos(startAngle);
            const y1 = center + radius * Math.sin(startAngle);
            const x2 = center + radius * Math.cos(endAngle);
            const y2 = center + radius * Math.sin(endAngle);

            // Flag for large arc
            const largeArcFlag = percent > 0.5 ? 1 : 0;

            // SVG Path command
            // M center L startArc A radius radius 0 largeArc endArc Z
            // Note: -PI/2 rotation is standard to start from top, but for simplicity 0 is fine (starts at 3 o'clock)
            const pathData = `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
            
            svgContent += `<path d="${pathData}" fill="${this.getCategoryColor(category)}" stroke="white" stroke-width="1"/>`;
            
            cumulativePercent += percent;
          }
        });
    }

    // Inner white circle for text contrast
    svgContent += `<circle cx="${center}" cy="${center}" r="${radius * 0.4}" fill="white" opacity="0.8"/>`;
    
    // Text count
    const fontSize = size * 0.35;
    svgContent += `<text x="${center}" y="${center}" font-family="Arial, sans-serif" font-size="${fontSize}" font-weight="bold" fill="#111827" text-anchor="middle" dominant-baseline="middle" dy="1">${total}</text>`;

    const svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="none" xmlns="http://www.w3.org/2000/svg">
      ${svgContent}
    </svg>`;

    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  render(cluster: Cluster, stats: ClusterStats): google.maps.Marker {
    // 1. Calculate composition of the cluster
    const counts: { [key: string]: number } = {
      hospital: 0,
      shelter: 0,
      alert: 0,
      general: 0
    };

    cluster.markers.forEach(marker => {
      const title = marker.getTitle() || '';
      const category = this.getCategoryFromMarkerTitle(title);
      counts[category] = (counts[category] || 0) + 1;
    });

    // 2. Create detailed tooltip
    const t = translations[this.language];
    const parts: string[] = [];
    if (counts.alert > 0) parts.push(`${counts.alert} ${t.categories.alert}`);
    if (counts.hospital > 0) parts.push(`${counts.hospital} ${t.categories.hospital}`);
    if (counts.shelter > 0) parts.push(`${counts.shelter} ${t.categories.shelter}`);
    if (counts.general > 0) parts.push(`${counts.general} ${t.categories.general}`);

    const detailedTitle = `${t.clusterTitle.replace('{count}', stats.count.toString())}\n${t.clusterContains}: ${parts.join(', ')}`;

    // 3. Generate Pie Chart Icon
    const size = 40 + Math.min(stats.count, 20); // Dynamic size up to a point
    const iconUrl = this.createPieChartSvg(counts, stats.count, size);

    const icon: google.maps.Icon = {
      url: iconUrl,
      scaledSize: new window.google.maps.Size(size, size),
      anchor: new window.google.maps.Point(size / 2, size / 2),
    };
    
    const clusterMarker = new window.google.maps.Marker({
      position: cluster.position,
      icon: icon,
      title: detailedTitle,
      map: this.map,
      optimized: false,
      zIndex: google.maps.Marker.MAX_ZINDEX
    });

    // Hover effect: scale up slightly
    clusterMarker.addListener('mouseover', () => {
       const hoverSize = size * 1.1;
       clusterMarker.setIcon({
          url: iconUrl, // Re-use URL, just scale size
          scaledSize: new window.google.maps.Size(hoverSize, hoverSize),
          anchor: new window.google.maps.Point(hoverSize / 2, hoverSize / 2),
       });
       clusterMarker.setZIndex(google.maps.Marker.MAX_ZINDEX + 1);
    });

    clusterMarker.addListener('mouseout', () => {
      clusterMarker.setIcon(icon);
      clusterMarker.setZIndex(google.maps.Marker.MAX_ZINDEX);
    });

    return clusterMarker;
  }
}

const MapComponent: React.FC<MapComponentProps> = ({ 
  markers, 
  centerLat, 
  centerLng, 
  filterText, 
  notificationPermissionStatus, 
  language = 'en',
  enableDrawing = false,
  onRegionDrawn,
  onClearDrawing
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const googleMap = useRef<google.maps.Map | null>(null);
  const infoWindow = useRef<google.maps.InfoWindow | null>(null);
  const markerClusterer = useRef<MarkerClusterer | null>(null);
  const drawingManager = useRef<google.maps.drawing.DrawingManager | null>(null);
  const currentOverlay = useRef<any>(null);
  
  const [simulatedMarkerStatuses, setSimulatedMarkerStatuses] = useState<Record<string, MapMarker['category']>>({});
  const updateIntervalRef = useRef<number | null>(null);

  const t = translations[language];

  // Helper to get custom icon based on marker category
  const getMarkerIcon = (category: MapMarker['category'] = 'general'): google.maps.Icon => {
    let svgPath: string;
    let fillColor: string;
    const strokeColor: string = '#ffffff';

    switch (category) {
      case 'hospital':
        fillColor = '#3B82F6'; // Blue
        // Circle with Plus sign
        svgPath = `<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/>`;
        break;
      case 'shelter':
        fillColor = '#10B981'; // Green
        // House icon
        svgPath = `<path d="M12 3L2 12h3v8h14v-8h3L12 3zm0 2.62L17.38 10H6.62L12 5.62zM7 18v-6h10v6H7z"/>`;
        break;
      case 'alert':
        fillColor = '#EF4444'; // Red
        // Circle with Exclamation
        svgPath = `<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>`;
        break;
      case 'general':
      default:
        fillColor = '#6B7280'; // Gray/Slate (Distinct from Blue Hospital)
        // Standard Pin
        svgPath = `<path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>`;
        break;
    }

    const size = 36;
    const scale = 1.1;

    // Important: Use encodeURIComponent to ensure the SVG data URI is valid across browsers
    const svg = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="${svgPath}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1"/>
    </svg>`;

    return {
      url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
      scaledSize: new window.google.maps.Size(size * scale, size * scale),
      anchor: new window.google.maps.Point((size * scale) / 2, size * scale),
    };
  };

  useEffect(() => {
    if (!window.google || !window.google.maps) {
      return;
    }
    if (!window.MarkerClusterer) {
      return;
    }

    if (mapRef.current && !googleMap.current) {
      const defaultCenter = { lat: centerLat || 0, lng: centerLng || 0 };
      googleMap.current = new window.google.maps.Map(mapRef.current, {
        center: defaultCenter,
        zoom: 2,
        mapId: "DISASTER_RELIEF_MAP",
      });
      infoWindow.current = new window.google.maps.InfoWindow();
      
      markerClusterer.current = new window.MarkerClusterer({
        map: googleMap.current,
        markers: [],
        renderer: new CustomClusterRenderer(googleMap.current, language as Language),
      });
    }
  }, [centerLat, centerLng, language]); // Re-init if language changes to update renderer

  // Initialize Drawing Manager
  useEffect(() => {
    if (!googleMap.current || !window.google || !window.google.maps || !window.google.maps.drawing) return;

    if (!drawingManager.current) {
      drawingManager.current = new window.google.maps.drawing.DrawingManager({
        drawingMode: null,
        drawingControl: false, // We control this via props
        drawingControlOptions: {
          position: 2, // google.maps.ControlPosition.TOP_CENTER
          drawingModes: [
            window.google.maps.drawing.OverlayType.POLYGON,
            window.google.maps.drawing.OverlayType.RECTANGLE,
          ],
        },
        polygonOptions: {
          fillColor: '#3B82F6',
          fillOpacity: 0.3,
          strokeWeight: 2,
          strokeColor: '#1D4ED8',
          editable: false,
          clickable: false,
        },
        rectangleOptions: {
            fillColor: '#3B82F6',
            fillOpacity: 0.3,
            strokeWeight: 2,
            strokeColor: '#1D4ED8',
            editable: false,
            clickable: false,
        }
      });
      drawingManager.current.setMap(googleMap.current);

      // Event listener for shape completion
      window.google.maps.event.addListener(drawingManager.current, 'overlaycomplete', (event: google.maps.drawing.OverlayCompleteEvent) => {
        // Clear existing overlay if any (enforce single shape)
        if (currentOverlay.current) {
          currentOverlay.current.setMap(null);
        }

        currentOverlay.current = event.overlay;
        
        // Disable drawing mode after one shape is drawn
        if (drawingManager.current) {
            drawingManager.current.setDrawingMode(null);
        }

        let coords: { lat: number, lng: number }[] = [];

        if (event.type === window.google.maps.drawing.OverlayType.POLYGON) {
            const path = (event.overlay as google.maps.Polygon).getPath();
            const array = path.getArray();
            coords = array.map(p => ({ lat: p.lat(), lng: p.lng() }));
        } else if (event.type === window.google.maps.drawing.OverlayType.RECTANGLE) {
            const bounds = (event.overlay as google.maps.Rectangle).getBounds();
            const ne = bounds.getNorthEast();
            const sw = bounds.getSouthWest();
            // Create polygon from bounds (clockwise)
            coords = [
                { lat: ne.lat(), lng: ne.lng() },
                { lat: sw.lat(), lng: ne.lng() },
                { lat: sw.lat(), lng: sw.lng() },
                { lat: ne.lat(), lng: sw.lng() },
            ];
        }

        if (onRegionDrawn && coords.length > 0) {
            onRegionDrawn(coords);
        }
      });
    }
  }, [onRegionDrawn]);

  // Handle Drawing Mode Toggle
  useEffect(() => {
    if (drawingManager.current && window.google && window.google.maps) {
        if (enableDrawing) {
             drawingManager.current.setDrawingMode(window.google.maps.drawing.OverlayType.POLYGON);
             drawingManager.current.setOptions({ drawingControl: true });
        } else {
             drawingManager.current.setDrawingMode(null);
             drawingManager.current.setOptions({ drawingControl: false });
        }
    }
  }, [enableDrawing]);

  // Clear Drawing Effect
  useEffect(() => {
     if (markers.length === 0 && currentOverlay.current && !enableDrawing) {
        // Clear the shape if markers are cleared and we aren't actively drawing
        currentOverlay.current.setMap(null);
        currentOverlay.current = null;
     }
  }, [enableDrawing, markers]);

  useEffect(() => {
    if (updateIntervalRef.current) {
      clearInterval(updateIntervalRef.current);
    }

    if (markers.length > 0) {
      setSimulatedMarkerStatuses({}); 

      const categories: MapMarker['category'][] = ['general', 'alert', 'hospital', 'shelter'];

      updateIntervalRef.current = window.setInterval(() => {
        setSimulatedMarkerStatuses(prevSimulatedStatuses => {
          const activeMarkers = markers;
          if (activeMarkers.length === 0) return prevSimulatedStatuses;

          const randomIndex = Math.floor(Math.random() * activeMarkers.length);
          const markerToUpdate = activeMarkers[randomIndex];
          if (!markerToUpdate) return prevSimulatedStatuses;

          const randomCategoryIndex = Math.floor(Math.random() * categories.length);
          const newCategory = categories[randomCategoryIndex];

          if (newCategory === 'alert' && notificationPermissionStatus === 'granted' && 'Notification' in window) {
            const notificationTitle = `Critical Alert: ${markerToUpdate.name}`;
            const notificationOptions = {
              body: `Status changed to: ${newCategory.toUpperCase()}. Check the map for details.`,
              icon: 'https://cdn-icons-png.flaticon.com/512/3221/3221776.png',
              vibrate: [200, 100, 200],
              tag: `alert-${markerToUpdate.id}`,
              renotify: true,
            };

            const notification = new Notification(notificationTitle, notificationOptions);

            notification.onclick = (event) => {
              event.preventDefault();
              window.focus();
            };
          }

          return {
            ...prevSimulatedStatuses,
            [markerToUpdate.id]: newCategory,
          };
        });
      }, 5000);
    } else {
      setSimulatedMarkerStatuses({});
    }

    return () => {
      if (updateIntervalRef.current) {
        clearInterval(updateIntervalRef.current);
        updateIntervalRef.current = null;
      }
    };
  }, [markers, notificationPermissionStatus]);

  useEffect(() => {
    if (!googleMap.current || !window.google || !window.google.maps || !markerClusterer.current) return;

    markerClusterer.current.clearMarkers();
    infoWindow.current?.close();

    const lowerCaseFilterText = filterText?.toLowerCase().trim();
    
    const filteredMarkersData = markers.filter(marker => {
      const effectiveCategory = simulatedMarkerStatuses[marker.id] || marker.category || 'general';
      const translatedCategory = t.categories[effectiveCategory] || effectiveCategory;

      if (!lowerCaseFilterText) return true;
      return (
        marker.name.toLowerCase().includes(lowerCaseFilterText) ||
        (marker.description && marker.description.toLowerCase().includes(lowerCaseFilterText)) ||
        translatedCategory.toLowerCase().includes(lowerCaseFilterText)
      );
    });

    const newGoogleMarkers: google.maps.Marker[] = [];
    const bounds = new window.google.maps.LatLngBounds();

    if (filteredMarkersData.length > 0) {
      filteredMarkersData.forEach((markerData) => {
        const position = { lat: markerData.latitude, lng: markerData.longitude };
        const effectiveCategory = simulatedMarkerStatuses[markerData.id] || markerData.category || 'general';
        const translatedCategory = t.categories[effectiveCategory] || effectiveCategory;
        const effectiveDescription = markerData.description || t.noDescription;

        const marker = new window.google.maps.Marker({
          position: position,
          title: `${markerData.name} - ${effectiveDescription} (${t.category}: ${translatedCategory})`,
          icon: getMarkerIcon(effectiveCategory),
        });

        marker.addListener('click', () => {
          if (infoWindow.current && googleMap.current) {
            infoWindow.current.close();
            infoWindow.current.setContent(
              `<div role="dialog" aria-label="${t.locationDetails}" class="p-2">
                <h3 class="font-semibold text-gray-900 text-base">${markerData.name}</h3>
                <p class="text-gray-700 text-sm">${effectiveDescription}</p>
                <p class="text-gray-600 text-xs mt-1">${t.category}: <span class="capitalize">${translatedCategory}</span></p>
              </div>`
            );
            infoWindow.current.open(googleMap.current, marker);
            googleMap.current.panTo(marker.getPosition() as google.maps.LatLng);
          }
        });

        newGoogleMarkers.push(marker);
        bounds.extend(position);
      });

      markerClusterer.current.addMarkers(newGoogleMarkers);

      if (!bounds.isEmpty()) {
        googleMap.current.fitBounds(bounds);
        if (filteredMarkersData.length === 1 && googleMap.current.getZoom() !== undefined) {
          googleMap.current.setZoom(Math.min(googleMap.current.getZoom()! + 3, 15));
        }
      } else {
        if (markers.length === 0 && !enableDrawing) {
            googleMap.current.setCenter({ lat: centerLat || 0, lng: centerLng || 0 });
            googleMap.current.setZoom(2);
        }
      }
    } else if (markers.length === 0 && !enableDrawing) {
      googleMap.current.setCenter({ lat: centerLat || 0, lng: centerLng || 0 });
      googleMap.current.setZoom(2);
    }
  }, [markers, centerLat, centerLng, filterText, simulatedMarkerStatuses, language, t, enableDrawing]);

  return (
    <div
      ref={mapRef}
      className="w-full h-96 rounded-lg shadow-md border border-gray-200"
      aria-label="Google Map displaying identified locations with marker clustering"
      role="region"
    >
      {!window.google?.maps && (
        <div className="flex justify-center items-center h-full bg-gray-50 text-gray-500 p-4 text-center">
          {t.mapLoading}
        </div>
      )}
    </div>
  );
};

export default MapComponent;
