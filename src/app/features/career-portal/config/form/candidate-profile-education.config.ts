import { Validators } from '@angular/forms';
import { TEXT_INPUT_ACCEPT_STRIP } from '@shared/constants';
import {
  EDataType,
  ETextCase,
  IFormConfig,
  IOptionDropdown,
} from '@shared/types';
import { CAREER_PROFILE_LIMITS } from '../../constants/career-profile.constants';
import {
  ICandidateEducationEntryFormDto,
  ICandidateExperienceEntryFormDto,
  ICandidateSkillsFormDto,
} from '../../types/candidate-profile.dto';

const currentYear = new Date().getFullYear();

/** One degree. The degree and branch lists come from the API (the ERP lists). */
export const buildCandidateEducationFormConfig = (
  degrees: IOptionDropdown[],
  branches: IOptionDropdown[]
): IFormConfig<ICandidateEducationEntryFormDto> => ({
  fields: {
    degree: {
      fieldType: EDataType.SELECT,
      id: 'career-education-degree',
      fieldName: 'degree',
      label: 'Degree',
      selectConfig: { optionsDropdown: degrees, haveFilter: true },
      validators: [Validators.required],
    },
    branch: {
      fieldType: EDataType.SELECT,
      id: 'career-education-branch',
      fieldName: 'branch',
      label: 'Branch',
      selectConfig: { optionsDropdown: branches, haveFilter: true },
      validators: [Validators.required],
    },
    institution: {
      fieldType: EDataType.TEXT,
      id: 'career-education-institution',
      fieldName: 'institution',
      label: 'College / University',
      textConfig: {
        textCase: ETextCase.TITLECASE,
        maximumInputLength: CAREER_PROFILE_LIMITS.TEXT_MEDIUM,
      },
      validators: [
        Validators.required,
        Validators.maxLength(CAREER_PROFILE_LIMITS.TEXT_MEDIUM),
      ],
    },
    passingYear: {
      fieldType: EDataType.NUMBER,
      id: 'career-education-year',
      fieldName: 'passingYear',
      label: 'Year of Passing',
      numberConfig: {
        minimumBoundaryValue: CAREER_PROFILE_LIMITS.EARLIEST_PASSING_YEAR,
        maximumBoundaryValue:
          currentYear + CAREER_PROFILE_LIMITS.FUTURE_PASSING_YEARS,
        allowNumberFormatting: false,
      },
      validators: [
        Validators.required,
        Validators.min(CAREER_PROFILE_LIMITS.EARLIEST_PASSING_YEAR),
        Validators.max(
          currentYear + CAREER_PROFILE_LIMITS.FUTURE_PASSING_YEARS
        ),
      ],
    },
    scorePercent: {
      fieldType: EDataType.NUMBER,
      id: 'career-education-score',
      fieldName: 'scorePercent',
      label: 'Score (%)',
      hint: 'Using CGPA? Multiply it by 9.5.',
      numberConfig: {
        minimumBoundaryValue: 0,
        maximumBoundaryValue: 100,
        maximumFractionDigits: 2,
        suffix: '%',
      },
      validators: [Validators.required, Validators.min(0), Validators.max(100)],
    },
  },
});

/** The most recent job, plus total years across all jobs. */
export const CANDIDATE_EXPERIENCE_FORM_CONFIG: IFormConfig<ICandidateExperienceEntryFormDto> =
  {
    fields: {
      company: {
        fieldType: EDataType.TEXT,
        id: 'career-experience-company',
        fieldName: 'company',
        label: 'Company',
        textConfig: { maximumInputLength: CAREER_PROFILE_LIMITS.TEXT_MEDIUM },
        validators: [
          Validators.required,
          Validators.maxLength(CAREER_PROFILE_LIMITS.TEXT_MEDIUM),
        ],
      },
      designation: {
        fieldType: EDataType.TEXT,
        id: 'career-experience-designation',
        fieldName: 'designation',
        label: 'Designation',
        textConfig: {
          textCase: ETextCase.TITLECASE,
          maximumInputLength: CAREER_PROFILE_LIMITS.TEXT_SHORT,
        },
        validators: [
          Validators.required,
          Validators.maxLength(CAREER_PROFILE_LIMITS.TEXT_SHORT),
        ],
      },
      startDate: {
        fieldType: EDataType.DATE,
        id: 'career-experience-start',
        fieldName: 'startDate',
        label: 'Start Date',
        dateConfig: { maxDate: new Date() },
        validators: [Validators.required],
      },
      endDate: {
        fieldType: EDataType.DATE,
        id: 'career-experience-end',
        fieldName: 'endDate',
        label: 'End Date',
        dateConfig: { maxDate: new Date() },
      },
      isCurrent: {
        fieldType: EDataType.CHECKBOX,
        id: 'career-experience-current',
        fieldName: 'isCurrent',
        defaultValue: false,
        checkboxConfig: {
          options: [{ label: 'I work here now', value: 'isCurrent' }],
          binary: true,
        },
      },
      responsibilities: {
        fieldType: EDataType.TEXT_AREA,
        id: 'career-experience-work',
        fieldName: 'responsibilities',
        label: 'What you worked on (optional)',
        placeholder: 'Projects, equipment, your role',
        textAreaConfig: { rows: 3, autoResize: true },
        validators: [
          Validators.maxLength(
            CAREER_PROFILE_LIMITS.RESPONSIBILITIES_MAX_LENGTH
          ),
        ],
      },
      totalExperienceYears: {
        fieldType: EDataType.TEXT,
        id: 'career-experience-total',
        fieldName: 'totalExperienceYears',
        label: 'Total Experience (years)',
        hint: 'All your jobs together, in full years.',
        textConfig: {
          maximumInputLength: CAREER_PROFILE_LIMITS.TOTAL_EXPERIENCE_MAX_DIGITS,
          regex: TEXT_INPUT_ACCEPT_STRIP.DIGITS,
        },
        validators: [
          Validators.required,
          Validators.maxLength(
            CAREER_PROFILE_LIMITS.TOTAL_EXPERIENCE_MAX_DIGITS
          ),
        ],
      },
    },
  };

export const CANDIDATE_SKILLS_FORM_CONFIG: IFormConfig<ICandidateSkillsFormDto> =
  {
    fields: {
      skills: {
        fieldType: EDataType.AUTOCOMPLETE,
        id: 'career-profile-skills',
        fieldName: 'skills',
        label: 'Skills',
        placeholder: 'Type a skill and press Enter or comma',
        autocompleteConfig: {
          multiple: true,
          addOnBlur: true,
          addOnTab: true,
          separator: ',',
          optionLabel: 'label',
          showClearButton: false,
          filterBy: 'label',
        },
      },
    },
  };
