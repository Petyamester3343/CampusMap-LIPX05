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
  ViewChild,
  signal
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import * as L from 'leaflet';
import { LatLngTuple } from '../../core/models/building.models';

@Component({
  selector: 'app-polygon-editor',
  standalone: true,
  imports: [MatButtonModule],
  templateUrl: './polygon-editor.component.html',
  styleUrl: './polygon-editor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PolygonEditorComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() polygon: LatLngTuple[] = [];
  @Output() readonly polygonChange = new EventEmitter<LatLngTuple[]>();
  @ViewChild('mapContainer', { static: true }) private readonly mapContainer?: ElementRef<HTMLDivElement>;

  protected readonly canUndo = signal(false);
  protected readonly canRedo = signal(false);

  private map?: L.Map;
  private polygonLayer?: L.Polygon;
  private markerLayer?: L.LayerGroup;
  private history: LatLngTuple[][] = [];
  private future: LatLngTuple[][] = [];

  ngAfterViewInit(): void {
    this.map = L.map(this.mapContainer!.nativeElement).setView([47.475, 19.059], 17);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    this.map.on('click', (event: L.LeafletMouseEvent) => {
      this.commit([...this.polygon, [event.latlng.lat, event.latlng.lng]]);
    });

    this.render();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['polygon'] && this.map) {
      this.render();
    }
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  protected undo(): void {
    if (!this.history.length) {
      return;
    }

    this.future = [this.polygon, ...this.future];
    const previous = this.history.pop() ?? [];
    this.updateState(previous, false);
  }

  protected redo(): void {
    if (!this.future.length) {
      return;
    }

    this.history = [...this.history, this.polygon];
    const nextPolygon = this.future.shift() ?? [];
    this.updateState(nextPolygon, false);
  }

  protected clear(): void {
    this.commit([]);
  }

  protected removeLastPoint(): void {
    this.commit(this.polygon.slice(0, -1));
  }

  private commit(nextPolygon: LatLngTuple[]): void {
    this.history = [...this.history, this.polygon];
    this.future = [];
    this.updateState(nextPolygon, true);
  }

  private updateState(nextPolygon: LatLngTuple[], emitChange: boolean): void {
    this.polygon = nextPolygon;
    this.canUndo.set(this.history.length > 0);
    this.canRedo.set(this.future.length > 0);
    this.render();

    if (emitChange) {
      this.polygonChange.emit(nextPolygon);
    } else {
      this.polygonChange.emit([...nextPolygon]);
    }
  }

  private render(): void {
    this.polygonLayer?.remove();
    this.markerLayer?.remove();
    this.markerLayer = L.layerGroup().addTo(this.map!);

    this.polygon.forEach((point, index) => {
      const marker = L.circleMarker(point, {
        radius: 6,
        color: '#1f6f78',
        fillColor: '#d5ae73',
        fillOpacity: 1
      }).addTo(this.markerLayer!);
      marker.bindTooltip(`Pont ${index + 1}`);
      marker.on('click', () => {
        const nextPolygon = this.polygon.filter((_, pointIndex) => pointIndex !== index);
        this.commit(nextPolygon);
      });
    });

    if (this.polygon.length >= 2) {
      this.polygonLayer = L.polygon(this.polygon, {
        color: '#8f4f2b',
        fillColor: '#c77e4b',
        fillOpacity: 0.28,
        weight: 3
      }).addTo(this.map!);
    }

    const bounds =
      this.polygonLayer?.getBounds() ??
      (this.polygon.length ? L.latLngBounds(this.polygon) : undefined);

    if (bounds?.isValid()) {
      this.map?.fitBounds(bounds, { padding: [24, 24], maxZoom: 18 });
    }
  }
}
