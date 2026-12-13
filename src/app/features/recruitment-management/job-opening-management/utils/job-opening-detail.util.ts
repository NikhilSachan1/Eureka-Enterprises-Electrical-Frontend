import { APP_CONFIG } from '@core/config';
import {
  EDataType,
  IDataViewDetails,
  IDataViewDetailsWithEntity,
} from '@shared/types';
import {
  JOB_OPENING_DETAIL_TEMPLATES,
  JOB_OPENING_STATUS_LABELS,
} from '../constants';
import { IJobOpeningGetBaseResponseDto } from '../types/job-opening.dto';
import { IJobOpeningDetailLabels } from '../types/job-opening.interface';
import {
  formatExperienceRange,
  formatSalaryRange,
} from '@features/recruitment-shared/utils/job-opening-format.util';

const dateEntry = (
  label: string,
  value: string | null
): IDataViewDetails['entryData'][number] => ({
  label,
  value,
  type: EDataType.DATE,
  format: APP_CONFIG.DATE_FORMATS.DEFAULT,
});

const textEntry = (
  label: string,
  value: string | null
): IDataViewDetails['entryData'][number] => ({
  label,
  value: value?.trim() ? value : null,
  customTemplateKey: value?.trim()
    ? JOB_OPENING_DETAIL_TEMPLATES.TEXT
    : undefined,
  detailTemplateFullRow: true,
});

const chipsEntry = (
  label: string,
  values: string[]
): IDataViewDetails['entryData'][number] => ({
  label,
  value: values.length ? values : null,
  customTemplateKey: values.length
    ? JOB_OPENING_DETAIL_TEMPLATES.CHIPS
    : undefined,
  detailTemplateFullRow: true,
});

/** Everything HR entered for a job, as the detail drawer shows it. */
export const toJobOpeningDetails = (
  record: IJobOpeningGetBaseResponseDto,
  labels: IJobOpeningDetailLabels
): IDataViewDetailsWithEntity => ({
  details: [
    {
      status: { approvalStatus: JOB_OPENING_STATUS_LABELS[record.status] },
      entryData: [
        { label: 'Job Title', value: record.title },
        { label: 'Designation', value: labels.designation },
        { label: 'Location', value: record.location },
        { label: 'Employment Type', value: labels.employmentType },
        { label: 'Openings', value: String(record.openings) },
        {
          label: 'Experience',
          value: formatExperienceRange(
            record.experienceMinYears,
            record.experienceMaxYears
          ),
        },
        {
          label: 'Salary (monthly)',
          value: formatSalaryRange(
            record.salaryMin,
            record.salaryMax,
            record.showSalary
          ),
        },
        dateEntry('Last Date to Apply', record.applicationDeadline),
        dateEntry('Published On', record.publishedAt),
        dateEntry('Closed On', record.closedAt),
        chipsEntry('Qualifications', labels.qualifications),
        chipsEntry('Skills', record.skills),
        textEntry('Description', record.description),
        textEntry('Responsibilities', record.responsibilities),
        textEntry('Requirements', record.requirements),
      ],
    },
  ],
});
