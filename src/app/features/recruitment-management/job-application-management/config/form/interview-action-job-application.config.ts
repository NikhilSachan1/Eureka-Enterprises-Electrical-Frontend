import { Validators } from '@angular/forms';
import { EDataType, IFormConfig, IFormInputFieldsConfig } from '@shared/types';
import { EInterviewStatus } from '@features/recruitment-shared/types/candidate-interview.enum';
import {
  JOB_APPLICATION_INTERVIEW_CHANGE_OPTIONS,
  JOB_APPLICATION_INTERVIEW_LIMITS,
  JOB_APPLICATION_INTERVIEW_MESSAGES,
  JOB_APPLICATION_INTERVIEW_RATING_OPTIONS,
} from '../../constants/job-application-interview.constants';
import { EJobApplicationInterviewAction } from '../../types/job-application.enum';
import { IJobApplicationInterviewActionFormDto } from '../../types/job-application-interview.dto';

const LIMITS = JOB_APPLICATION_INTERVIEW_LIMITS;
const { HINT } = JOB_APPLICATION_INTERVIEW_MESSAGES;

/** Label, hint and limits of the text box, per action. */
const TEXT_FIELD: Record<
  Exclude<
    EJobApplicationInterviewAction,
    | EJobApplicationInterviewAction.SCHEDULE
    | EJobApplicationInterviewAction.RESCHEDULE
  >,
  { label: string; hint: string; maxLength: number; isRequired: boolean }
> = {
  [EJobApplicationInterviewAction.CANCEL]: {
    label: 'Reason',
    hint: HINT.CANCEL_REASON,
    maxLength: LIMITS.NOTE_MAX_LENGTH,
    isRequired: true,
  },
  [EJobApplicationInterviewAction.FEEDBACK]: {
    label: 'Comments',
    hint: HINT.FEEDBACK,
    maxLength: LIMITS.FEEDBACK_MAX_LENGTH,
    isRequired: false,
  },
  [EJobApplicationInterviewAction.PASS]: {
    label: 'Note for the Candidate',
    hint: HINT.RESULT_NOTE,
    maxLength: LIMITS.NOTE_MAX_LENGTH,
    isRequired: false,
  },
  [EJobApplicationInterviewAction.FAIL]: {
    label: 'Note for the Candidate',
    hint: HINT.RESULT_NOTE,
    maxLength: LIMITS.NOTE_MAX_LENGTH,
    isRequired: false,
  },
  [EJobApplicationInterviewAction.HOLD]: {
    label: 'Note for the Candidate',
    hint: HINT.RESULT_NOTE,
    maxLength: LIMITS.NOTE_MAX_LENGTH,
    isRequired: false,
  },
  [EJobApplicationInterviewAction.CHANGE_RESULT]: {
    label: 'Reason',
    hint: HINT.CHANGE_REASON,
    maxLength: LIMITS.NOTE_MAX_LENGTH,
    isRequired: true,
  },
};

/** Deciding a round again after a correction is itself a correction. */
const CORRECTION_TEXT_FIELD =
  TEXT_FIELD[EJobApplicationInterviewAction.CHANGE_RESULT];

/** Cancel (reason), feedback (rating + comments), result (note) or change result (new result + reason). */
export const buildInterviewActionJobApplicationFormConfig = (
  action: EJobApplicationInterviewAction,
  current: {
    rating: number | null;
    feedback: string | null;
    status: EInterviewStatus;
    isCorrection: boolean;
  }
): IFormConfig<IJobApplicationInterviewActionFormDto> => {
  const isFeedback = action === EJobApplicationInterviewAction.FEEDBACK;
  const isChange = action === EJobApplicationInterviewAction.CHANGE_RESULT;
  const isResult =
    action === EJobApplicationInterviewAction.PASS ||
    action === EJobApplicationInterviewAction.FAIL;
  const text =
    isResult && current.isCorrection
      ? CORRECTION_TEXT_FIELD
      : (TEXT_FIELD[action as keyof typeof TEXT_FIELD] ??
        TEXT_FIELD[EJobApplicationInterviewAction.PASS]);
  const fields: IFormInputFieldsConfig<IJobApplicationInterviewActionFormDto> =
    {
      rating: {
        fieldType: EDataType.SELECT,
        id: 'jobApplicationInterviewRating',
        fieldName: 'rating',
        label: 'Rating',
        defaultValue:
          isFeedback && current.rating !== null ? String(current.rating) : null,
        selectConfig: {
          optionsDropdown: JOB_APPLICATION_INTERVIEW_RATING_OPTIONS,
        },
        validators: isFeedback ? [Validators.required] : [],
      },
      result: {
        fieldType: EDataType.SELECT,
        id: 'jobApplicationInterviewNewResult',
        fieldName: 'result',
        label: 'New Result',
        defaultValue: null,
        selectConfig: {
          optionsDropdown:
            JOB_APPLICATION_INTERVIEW_CHANGE_OPTIONS[current.status] ?? [],
        },
        validators: isChange ? [Validators.required] : [],
      },
      text: {
        fieldType: EDataType.TEXT_AREA,
        id: 'jobApplicationInterviewActionText',
        fieldName: 'text',
        label: text.label,
        hint: text.hint,
        defaultValue: isFeedback ? current.feedback : null,
        validators: [
          ...(text.isRequired ? [Validators.required] : []),
          Validators.maxLength(text.maxLength),
        ],
      },
    };
  return { fields };
};
