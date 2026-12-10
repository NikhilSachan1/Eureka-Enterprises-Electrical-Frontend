import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { DrawerDetailBase } from '@shared/base/drawer-detail.base';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import { AppConfigurationService } from '@shared/services';
import { getMappedValueFromArrayOfObjects } from '@shared/utility';
import { ViewDetailComponent } from '@shared/components/view-detail/view-detail.component';
import { IJobOpeningGetBaseResponseDto } from '../../types/job-opening.dto';
import { toJobOpeningDetails } from '../../utils/job-opening-detail.util';

/** Drawer: everything HR entered for one job opening. */
@Component({
  selector: 'app-get-job-opening-detail',
  imports: [ViewDetailComponent],
  templateUrl: './get-job-opening-detail.component.html',
  styleUrl: './get-job-opening-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetJobOpeningDetailComponent extends DrawerDetailBase {
  protected readonly drawerData = inject(DRAWER_DATA) as {
    jobOpening: IJobOpeningGetBaseResponseDto;
  };
  private readonly appConfigurationService = inject(AppConfigurationService);

  /** Labels come from configuration, so this updates once it loads. */
  protected readonly details = computed(() => {
    const record = this.drawerData.jobOpening;
    const config = this.appConfigurationService;
    return toJobOpeningDetails(record, {
      employmentType: getMappedValueFromArrayOfObjects(
        config.jobEmploymentTypes(),
        record.employmentType
      ),
      designation: record.designation
        ? getMappedValueFromArrayOfObjects(
            config.designations(),
            record.designation
          )
        : null,
      qualifications: record.qualifications.map(value =>
        getMappedValueFromArrayOfObjects(config.degrees(), value)
      ),
    });
  });

  protected asList(value: unknown): string[] {
    return Array.isArray(value) ? (value as string[]) : [];
  }
}
