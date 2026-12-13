import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { LoggerService } from '@core/services';
import { IOptionDropdown } from '@shared/types';
import { JobApplicationService } from '../services/job-application.service';

/** Jobs that have applications, for the list's job filter. An empty list if it fails. */
export const jobApplicationJobOptionsResolver: ResolveFn<
  IOptionDropdown[]
> = () => {
  const logger = inject(LoggerService);
  return inject(JobApplicationService)
    .getJobOptions()
    .pipe(
      map(jobs =>
        jobs.map(job => ({
          label: `${job.title} (${job.applications})`,
          value: job.id,
        }))
      ),
      catchError(error => {
        logger.warn('Could not load jobs for the application filter', error);
        return of([]);
      })
    );
};
