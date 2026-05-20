import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  effect,
  inject,
  signal
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { BuildingsStore } from '../../core/store/buildings.store';
import { polygonMinimumPointsValidator } from '../../core/validators/polygon.validator';
import { BuildingPayload, LatLngTuple } from '../../core/models/building.models';
import { PolygonEditorComponent } from '../../shared/map/polygon-editor.component';

@Component({
  selector: 'app-building-form-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    PolygonEditorComponent
  ],
  templateUrl: './building-form-page.component.html',
  styleUrl: './building-form-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BuildingFormPageComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly buildingsStore = inject(BuildingsStore);
  protected readonly buildingId = signal<string | null>(null);
  protected readonly existingBuilding = computed(() =>
    this.buildingsStore.buildings().find((building) => building.id === this.buildingId()) ?? null
  );

  protected readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required]],
    code: ['', [Validators.required]],
    description: ['', [Validators.required, Validators.maxLength(300)]],
    address: ['', [Validators.required]],
    floors: [1, [Validators.required, Validators.min(1)]],
    isPublic: [false],
    polygon: this.formBuilder.nonNullable.control<LatLngTuple[]>([], {
      validators: [polygonMinimumPointsValidator(3)]
    })
  });

  constructor() {
    effect(() => {
      const building = this.existingBuilding();
      if (!this.buildingId() || !building) {
        return;
      }

      this.form.patchValue({
        name: building.name,
        code: building.code,
        description: building.description,
        address: building.address,
        floors: building.floors,
        isPublic: building.isPublic,
        polygon: building.polygon.map(([lat, lng]) => [lat, lng] as LatLngTuple)
      });
    });
  }

  ngOnInit(): void {
    this.buildingsStore.loadBuildings();

    const id = this.route.snapshot.paramMap.get('id');
    this.buildingId.set(id);
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = this.form.getRawValue() as BuildingPayload;
    const onSuccess = () => void this.router.navigate(['/buildings']);

    if (this.buildingId()) {
      this.buildingsStore.updateBuilding(this.buildingId()!, payload, onSuccess);
      return;
    }

    this.buildingsStore.createBuilding(payload, onSuccess);
  }

  protected cancel(): void {
    void this.router.navigate(['/buildings']);
  }
}
