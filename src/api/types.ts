export interface Destination {
  id: number;
  name: string;
  state: string;
  nearbyCities: string;
  distanceFromAddis: number;
  averageTemp: string;
  estimatedCost: number;
  category: string;
  description: string;
}

export type DestinationInput = Omit<Destination, "id">;

export interface SavedTourResponse {
  id: number;
  destinationID: number;
  plannedDate: string | null;
  notes: string | null;
}

export interface SavedTourInput {
  destinationID: number;
  plannedDate: string | null;
  notes: string | null;
}

export interface SignupResponse {
  id: number;
  username: string;
  role: string;
}
