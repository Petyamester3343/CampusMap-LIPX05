import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'area',
  standalone: true
})
export class AreaPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (!value) {
      return '0 m2';
    }

    return `${new Intl.NumberFormat('hu-HU').format(value)} m2`;
  }
}
