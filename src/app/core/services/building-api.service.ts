import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Building } from '../models/building.models';

@Injectable({ providedIn: 'root' })
export class BuildingApiService {
  private readonly http = inject(HttpClient);

  getBuildings(): Observable<Building[]> {
    return this.http.get<Building[]>('/api/buildings');
  }

  createBuilding(payload: Building): Observable<Building> {
    return this.http.post<Building>('/api/buildings', payload);
  }

  updateBuilding(id: string, payload: Building): Observable<Building> {
    return this.http.put<Building>(`/api/buildings/${id}`, payload);
  }

  deleteBuilding(id: string): Observable<void> {
    return this.http.delete<void>(`/api/buildings/${id}`);
  }
}
