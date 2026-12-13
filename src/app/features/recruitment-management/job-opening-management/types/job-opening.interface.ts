import { IJobOpeningGetBaseResponseDto } from './job-opening.dto';
import { EJobEmploymentType, EJobOpeningStatus } from './job-opening.enum';

/** One row of the job openings table. */
export interface IJobOpening {
  id: string;
  title: string;
  designationLabel: string;
  location: string;
  employmentTypeLabel: string;
  experience: string;
  salary: string;
  openings: number;
  applicationDeadline: string | null;
  statusValue: EJobOpeningStatus;
  status: string;
  addedAt: string;
  originalRawData: IJobOpeningGetBaseResponseDto;
}

/** Body sent to POST / PATCH job-openings. */
export interface IJobOpeningPayload {
  title: string;
  designation: string | null;
  location: string;
  employmentType: EJobEmploymentType;
  experienceMinYears: number;
  experienceMaxYears: number | null;
  salaryMin: number | null;
  salaryMax: number | null;
  showSalary: boolean;
  openings: number;
  qualifications: string[];
  skills: string[];
  applicationDeadline: string | null;
  description: string;
  responsibilities: string | null;
  requirements: string | null;
}

/** Labels the detail drawer looks up from the recruitment configuration. */
export interface IJobOpeningDetailLabels {
  employmentType: string;
  designation: string | null;
  qualifications: string[];
}
