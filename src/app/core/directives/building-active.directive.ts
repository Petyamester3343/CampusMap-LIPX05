import { Directive, HostBinding, Input } from '@angular/core';

@Directive({
  selector: '[appBuildingActive]',
  standalone: true
})
export class BuildingActiveDirective {
  @Input({ alias: 'appBuildingActive' }) isActive = false;

  @HostBinding('class.is-active')
  get activeClass(): boolean {
    return this.isActive;
  }
}
