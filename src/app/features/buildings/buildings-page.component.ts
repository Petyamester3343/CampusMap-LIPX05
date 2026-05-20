import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { BuildingsStore } from '../../core/store/buildings.store';
import { AuthStore } from '../../core/store/auth.store';
import { AreaPipe } from '../../core/pipes/area.pipe';
import { BuildingActiveDirective } from '../../core/directives/building-active.directive';

@Component({
  selector: 'app-buildings-page',
  standalone: true,
  imports: [
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSlideToggleModule,
    AreaPipe,
    BuildingActiveDirective
  ],
  templateUrl: './buildings-page.component.html',
  styleUrl: './buildings-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BuildingsPageComponent implements OnInit {
  private readonly router = inject(Router);
  protected readonly buildingsStore = inject(BuildingsStore);
  protected readonly authStore = inject(AuthStore);
  protected readonly currentUserId = computed(() => this.authStore.user()?.id);

  ngOnInit(): void {
    this.buildingsStore.loadBuildings();
  }

  protected navigateToCreate(): void {
    void this.router.navigate(['/buildings/new']);
  }

  protected navigateToEdit(buildingId: string): void {
    void this.router.navigate(['/buildings', buildingId, 'edit']);
  }
}
