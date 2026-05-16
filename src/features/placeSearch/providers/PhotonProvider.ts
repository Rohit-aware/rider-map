import { PlaceSuggestion } from '../types';

export interface PlaceSearchProvider {
  searchPlaces(query: string, signal?: AbortSignal): Promise<PlaceSuggestion[]>;
}

export class PhotonProvider implements PlaceSearchProvider {
  private readonly baseUrl = 'https://photon.komoot.io/api/';

  async searchPlaces(query: string, signal?: AbortSignal): Promise<PlaceSuggestion[]> {
    if (!query || query.length < 3) return [];

    let lastError: any;
    for (let i = 0; i < 2; i++) {
      try {
        const response = await fetch(
          `${this.baseUrl}?q=${encodeURIComponent(query)}&limit=10`,
          { signal }
        );

        if (!response.ok) {
          throw new Error('Search request failed');
        }

        const data = await response.json();
        
        return (data.features || []).map((feature: any) => ({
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
        if (signal?.aborted) return [];
        // Wait before retry
        await new Promise(r => setTimeout(r, 300));
      }
    }
    throw lastError;
  }

  private formatSubtitle(props: any): string {
    const parts = [props.city, props.state, props.country].filter(Boolean);
    return parts.join(', ') || 'Global';
  }
}
