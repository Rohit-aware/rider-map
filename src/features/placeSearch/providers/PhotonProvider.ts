import { PlaceSuggestion } from '../types';

export interface PlaceSearchProvider {
  searchPlaces(query: string, signal?: AbortSignal, location?: { latitude: number; longitude: number }): Promise<PlaceSuggestion[]>;
}

export interface PhotonProperties {
  osm_id?: number | string;
  name?: string;
  city?: string;
  state?: string;
  country?: string;
  [key: string]: unknown;
}

export interface PhotonGeometry {
  coordinates: [number, number]; // [longitude, latitude]
}

export interface PhotonFeature {
  properties: PhotonProperties;
  geometry: PhotonGeometry;
}

export interface PhotonResponse {
  features?: PhotonFeature[];
}

export class PhotonProvider implements PlaceSearchProvider {
  private readonly baseUrl = 'https://photon.komoot.io/api/';
  private readonly MIN_QUERY_LENGTH = 3;
  private readonly MAX_RETRIES = 2;
  private readonly RETRY_DELAY_MS = 300;

  async searchPlaces(query: string, signal?: AbortSignal, location?: { latitude: number; longitude: number }): Promise<PlaceSuggestion[]> {
    const trimmedQuery = query?.trim() ?? '';
    if (trimmedQuery.length < this.MIN_QUERY_LENGTH) {
      return [];
    }

    let lastError: unknown;

    for (let attempt = 0; attempt < this.MAX_RETRIES; attempt++) {
      try {
        if (signal?.aborted) {
          return [];
        }

        let url = `${this.baseUrl}?q=${encodeURIComponent(trimmedQuery + ' Maharashtra')}&limit=40`;

        if (location) {
          url += `&lat=${location.latitude}&lon=${location.longitude}`;
        }

        const response = await fetch(url, { signal });

        if (!response.ok) {
          throw new Error(`Search request failed with status: ${response.status}`);
        }

        const data = (await response.json()) as PhotonResponse;
        const features = data.features ?? [];

        return features.map((feature) => ({
          id: feature.properties.osm_id?.toString() || Math.random().toString(),
          title: feature.properties.name || 'Unknown Location',
          subtitle: this.formatSubtitle(feature.properties),
          latitude: feature.geometry.coordinates[1],
          longitude: feature.geometry.coordinates[0],
        }));
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          return [];
        }

        lastError = error;

        // Don't retry if aborted
        if (signal?.aborted) {
          return [];
        }

        // Wait before retry, but not on the last attempt
        if (attempt < this.MAX_RETRIES - 1) {
          await new Promise((resolve) => setTimeout(resolve, this.RETRY_DELAY_MS));
        }
      }
    }

    throw lastError;
  }

  private formatSubtitle(props: PhotonProperties): string {
    const parts = [props.city, props.state, props.country].filter(Boolean);
    return parts.join(', ') || 'Global';
  }
}
