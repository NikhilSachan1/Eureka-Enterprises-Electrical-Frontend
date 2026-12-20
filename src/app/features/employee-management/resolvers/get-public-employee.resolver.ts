import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, of } from 'rxjs';
import { EmployeeService } from '../services/employee.service';
import { IEmployeePublicIdCardGetResponseDto } from '../types/employee.dto';

/** Null when the link is wrong or the check failed; the page then says "could not verify". */
export const getPublicEmployeeResolver: ResolveFn<
  IEmployeePublicIdCardGetResponseDto | null
> = route =>
  inject(EmployeeService)
    .getEmployeePublicIdCard(route.paramMap.get('employeeId') ?? '')
    .pipe(catchError(() => of(null)));
