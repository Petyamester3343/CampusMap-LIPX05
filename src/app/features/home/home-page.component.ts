import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatListModule } from '@angular/material/list';
import { MatChipsModule } from '@angular/material/chips';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BuildingsStore } from '../../core/store/buildings.store';
import { AuthStore } from '../../core/store/auth.store';
import { AreaPipe } from '../../core/pipes/area.pipe';
import { BuildingActiveDirective } from '../../core/directives/building-active.directive';
import { CampusMapComponent } from '../../shared/map/campus-map.component';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [
    MatCardModule,
    MatSlideToggleModule,
    MatListModule,
    MatChipsModule,
    FormsModule,
    AreaPipe,
    BuildingActiveDirective,
    CampusMapComponent
  ],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomePageComponent implements OnInit {
  private readonly router = inject(Router);
  protected readonly buildingsStore = inject(BuildingsStore);
  protected readonly authStore = inject(AuthStore);

  ngOnInit(): void {
    this.buildingsStore.loadBuildings();
  }

  protected openEditor(buildingId: string): void {
    void this.router.navigate(['/buildings', buildingId, 'edit']);
  }
}
