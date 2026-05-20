import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild
} from '@angular/core';
import * as L from 'leaflet';
import { Building } from '../../core/models/building.models';

@Component({
  selector: 'app-campus-map',
  standalone: true,
  template: '<div #mapContainer class="map-host"></div>',
  styleUrl: './campus-map.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CampusMapComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() buildings: Building[] = [];
  @Input() selectedBuildingId: string | null = null;
  @Input() hoveredBuildingId: string | null = null;
  @Output() readonly buildingSelected = new EventEmitter<string>();
  @Output() readonly buildingHovered = new EventEmitter<string | null>();
  @ViewChild('mapContainer', { static: true }) private readonly mapContainer?: ElementRef<HTMLDivElement>;

  private map?: L.Map;
  private readonly layers = new Map<string, L.Polygon>();
  private previousSelectedBuildingId: string | null = null;

  ngAfterViewInit(): void {
    this.map = L.map(this.mapContainer!.nativeElement, {
      zoomControl: true
    }).setView([47.475, 19.059], 17);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    this.renderBuildings();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.map) {
      return;
    }

    if (changes['buildings']) {
      this.renderBuildings();
    }

    if (changes['selectedBuildingId'] || changes['hoveredBuildingId']) {
      this.syncLayerStyles();
    }

    if (changes['selectedBuildingId']) {
      this.zoomToSelection();
      this.previousSelectedBuildingId = this.selectedBuildingId;
    }
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  private renderBuildings(): void {
    this.layers.forEach((layer) => layer.remove());
    this.layers.clear();

    const bounds = L.latLngBounds([]);

    for (const building of this.buildings) {
      const layer = L.polygon(building.polygon, this.getStyle(building.id)).addTo(this.map!);
      layer.bindPopup(`
        <strong>${building.name}</strong><br />
        ${building.code}<br />
        ${building.address}<br />
        Emeletek: ${building.floors}
      `, {
        autoPan: false,
        closeButton: false,
        offset: L.point(0, -4)
      });
      layer.on('click', () => this.buildingSelected.emit(building.id));
      layer.on('mouseover', () => {
        this.buildingHovered.emit(building.id);
        layer.openPopup();
      });
      layer.on('mouseout', () => {
        this.buildingHovered.emit(null);
        layer.closePopup();
      });
      this.layers.set(building.id, layer);
      bounds.extend(layer.getBounds());
    }

    this.syncLayerStyles();

    if (bounds.isValid()) {
      this.map!.fitBounds(bounds, { padding: [24, 24] });
    }
  }

  private syncLayerStyles(): void {
    this.layers.forEach((layer, buildingId) => {
      layer.setStyle(this.getStyle(buildingId));
    });
  }

  private zoomToSelection(): void {
    if (!this.selectedBuildingId || this.selectedBuildingId === this.previousSelectedBuildingId) {
      return;
    }

    const selectedLayer = this.layers.get(this.selectedBuildingId);
    if (!selectedLayer) {
      return;
    }

    this.map?.fitBounds(selectedLayer.getBounds(), {
      padding: [30, 30],
      maxZoom: 18
    });
  }

  private getStyle(buildingId: string): L.PathOptions {
    const isSelected = buildingId === this.selectedBuildingId;
    const isHovered = buildingId === this.hoveredBuildingId;

    return {
      color: isSelected ? '#1f6f78' : '#8f4f2b',
      fillColor: isHovered ? '#d08e54' : '#c77e4b',
      fillOpacity: isSelected ? 0.45 : 0.24,
      weight: isSelected ? 4 : 2
    };
  }
}
