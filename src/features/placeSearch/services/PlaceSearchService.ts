import { PlaceSearchProvider, PhotonProvider } from '../providers/PhotonProvider';
import { PlaceSuggestion } from '../types';

export class PlaceSearchService {
  private static instance: PlaceSearchService;
  private provider: PlaceSearchProvider;

  private constructor() {
    this.provider = new PhotonProvider();
  }

  public static getInstance(): PlaceSearchService {
    if (!PlaceSearchService.instance) {
      PlaceSearchService.instance = new PlaceSearchService();
    }
    return PlaceSearchService.instance;
  }

  async search(query: string, signal?: AbortSignal, location?: { latitude: number; longitude: number }): Promise<PlaceSuggestion[]> {
    return this.provider.searchPlaces(query, signal, location);
  }
}

export const searchService = PlaceSearchService.getInstance();
