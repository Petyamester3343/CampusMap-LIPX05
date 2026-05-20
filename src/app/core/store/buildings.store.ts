import { computed, inject, Injectable } from '@angular/core';
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withState
} from '@ngrx/signals';
import { catchError, EMPTY, finalize, tap } from 'rxjs';
import { Building, BuildingPayload } from '../models/building.models';
import { polygonAreaInSquareMeters } from '../utils/polygon.utils';
import { BuildingApiService } from '../services/building-api.service';
import { NotificationService } from '../services/notification.service';
import { AuthStore } from './auth.store';

type BuildingsState = {
  buildings: Building[];
  loading: boolean;
  searchTerm: string;
  selectedBuildingId: string | null;
  hoveredBuildingId: string | null;
  showPublicBuildings: boolean;
};

const normalizeBuilding = (building: Building): Building => ({
  ...building,
  polygon: (building.polygon ?? []).map(([lat, lng]) => [Number(lat), Number(lng)] as [number, number])
});

const BuildingsSignalStore = signalStore(
  { providedIn: 'root' },
  withState<BuildingsState>({
    buildings: [],
    loading: false,
    searchTerm: '',
    selectedBuildingId: null,
    hoveredBuildingId: null,
    showPublicBuildings: true
  }),
  withComputed((store, authStore = inject(AuthStore)) => ({
    ownBuildings: computed(() =>
      store.buildings().filter((building) => building.ownerUserId === authStore.user()?.id)
    ),
    visibleBuildings: computed(() => {
      const currentUserId = authStore.user()?.id;
      const normalizedSearch = store.searchTerm().trim().toLowerCase();

      return store.buildings().filter((building) => {
        const isOwned = building.ownerUserId === currentUserId;
        const passesOwnership = store.showPublicBuildings() ? isOwned || building.isPublic : isOwned;
        const passesSearch =
          !normalizedSearch ||
          building.name.toLowerCase().includes(normalizedSearch) ||
          building.code.toLowerCase().includes(normalizedSearch);

        return passesOwnership && passesSearch;
      });
    }),
    selectedBuilding: computed(() =>
      store.buildings().find((building) => building.id === store.selectedBuildingId()) ?? null
    )
  })),
  withMethods((store, api = inject(BuildingApiService), authStore = inject(AuthStore), notification = inject(NotificationService)) => ({
    loadBuildings() {
      patchState(store, { loading: true });

      api
        .getBuildings()
        .pipe(
          tap((buildings) =>
            patchState(store, { buildings: buildings.map((building) => normalizeBuilding(building)) })
          ),
          catchError(() => {
            notification.error('Az épületek betöltése sikertelen.');
            return EMPTY;
          }),
          finalize(() => patchState(store, { loading: false }))
        )
        .subscribe();
    },
    setSearchTerm(searchTerm: string) {
      patchState(store, { searchTerm });
    },
    togglePublicVisibility(showPublicBuildings: boolean) {
      patchState(store, { showPublicBuildings });
    },
    selectBuilding(buildingId: string | null) {
      patchState(store, { selectedBuildingId: buildingId });
    },
    hoverBuilding(buildingId: string | null) {
      patchState(store, { hoveredBuildingId: buildingId });
    },
    createBuilding(payload: BuildingPayload, onSuccess?: (building: Building) => void) {
      const currentUser = authStore.user();
      if (!currentUser) {
        return;
      }

      const now = new Date().toISOString();
      const building: Building = {
        id: crypto.randomUUID(),
        areaM2: polygonAreaInSquareMeters(payload.polygon),
        createdAt: now,
        updatedAt: now,
        ownerUserId: currentUser.id,
        ...payload
      };

      patchState(store, { loading: true });
      api
        .createBuilding(building)
        .pipe(
          tap((createdBuilding) => {
            patchState(store, {
              buildings: [...store.buildings(), createdBuilding]
            });
            notification.success('Az épület mentése sikeres.');
            onSuccess?.(createdBuilding);
          }),
          catchError(() => {
            notification.error('Az épület mentése sikertelen.');
            return EMPTY;
          }),
          finalize(() => patchState(store, { loading: false }))
        )
        .subscribe();
    },
    updateBuilding(id: string, payload: BuildingPayload, onSuccess?: (building: Building) => void) {
      const originalBuilding = store.buildings().find((building) => building.id === id);
      const currentUserId = authStore.user()?.id;

      if (!originalBuilding || originalBuilding.ownerUserId !== currentUserId) {
        notification.error('Csak a saját épületeid szerkeszthetők.');
        return;
      }

      const updatedBuilding: Building = {
        ...originalBuilding,
        ...payload,
        areaM2: polygonAreaInSquareMeters(payload.polygon),
        updatedAt: new Date().toISOString()
      };

      patchState(store, { loading: true });
      api
        .updateBuilding(id, updatedBuilding)
        .pipe(
          tap((savedBuilding) => {
            patchState(store, {
              buildings: store.buildings().map((building) =>
                building.id === id ? savedBuilding : building
              )
            });
            notification.success('Az épület frissítése sikeres.');
            onSuccess?.(savedBuilding);
          }),
          catchError(() => {
            notification.error('Az épület frissítése sikertelen.');
            return EMPTY;
          }),
          finalize(() => patchState(store, { loading: false }))
        )
        .subscribe();
    },
    deleteBuilding(id: string) {
      const building = store.buildings().find((item) => item.id === id);
      const currentUserId = authStore.user()?.id;

      if (!building || building.ownerUserId !== currentUserId) {
        notification.error('Csak a saját épületeid törölhetők.');
        return;
      }

      patchState(store, { loading: true });
      api
        .deleteBuilding(id)
        .pipe(
          tap(() => {
            patchState(store, {
              buildings: store.buildings().filter((item) => item.id !== id),
              selectedBuildingId: store.selectedBuildingId() === id ? null : store.selectedBuildingId()
            });
            notification.success('Az épület törlése sikeres.');
          }),
          catchError(() => {
            notification.error('Az épület törlése sikertelen.');
            return EMPTY;
          }),
          finalize(() => patchState(store, { loading: false }))
        )
        .subscribe();
    }
  }))
);

@Injectable({ providedIn: 'root' })
export class BuildingsStore extends BuildingsSignalStore {}
