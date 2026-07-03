export interface GroundingChunk {
  web?: {
    uri: string;
    title?: string;
  };
  maps?: {
    uri: string;
    title?: string;
    placeAnswerSources?: {
      reviewSnippets?: {
        text: string;
      }[];
    };
  };
}

export interface UserLocation {
  latitude: number;
  longitude: number;
}

export interface MapMarker {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  description?: string; // Additional info from the text
  category?: 'hospital' | 'shelter' | 'alert' | 'general'; // New: type of location for custom icons
}

// Fix: Declare global GeoJSON types for `FeatureCollection` to resolve the `Cannot find namespace 'GeoJSON'` error in `App.tsx`.
// This is a minimal declaration to satisfy the GeoJSON export requirement.
declare global {
  namespace GeoJSON {
    interface Feature {
      type: "Feature";
      geometry: {
        type: "Point";
        coordinates: [number, number]; // [longitude, latitude]
      };
      properties: {
        id: string;
        name: string;
        description?: string;
        category?: 'hospital' | 'shelter' | 'alert' | 'general';
        [key: string]: any; // Allow other properties
      };
    }

    interface FeatureCollection {
      type: "FeatureCollection";
      features: Feature[];
    }
  }
}