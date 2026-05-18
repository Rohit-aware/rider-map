export interface PlaceSuggestion {
  id: string;
  title: string;
  subtitle: string;
  latitude: number;
  longitude: number;
}

export interface PlaceDetails extends PlaceSuggestion {}

export interface SelectedDestination {
  latitude: number;
  longitude: number;
  address: string;
  name: string;
}

export interface SearchState {
  query: string;
  results: PlaceSuggestion[];
  isLoading: boolean;
  error: string | null;
}
