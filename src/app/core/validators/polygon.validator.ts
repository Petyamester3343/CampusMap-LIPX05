import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { LatLngTuple } from '../models/building.models';

export const polygonMinimumPointsValidator = (minimumPoints = 3): ValidatorFn => {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = (control.value ?? []) as LatLngTuple[];
    return value.length >= minimumPoints
      ? null
      : {
          polygonMinPoints: {
            required: minimumPoints,
            actual: value.length
          }
        };
  };
};
