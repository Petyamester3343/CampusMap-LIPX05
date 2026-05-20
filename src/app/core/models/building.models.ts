export type LatLngTuple = [number, number];

export interface Building {
  id: string;
  name: string;
  code: string;
  description: string;
  address: string;
  floors: number;
  ownerUserId: string;
  isPublic: boolean;
  polygon: LatLngTuple[];
  areaM2: number;
  createdAt: string;
  updatedAt: string;
}

export interface BuildingPayload {
  name: string;
  code: string;
  description: string;
  address: string;
  floors: number;
  isPublic: boolean;
  polygon: LatLngTuple[];
}
