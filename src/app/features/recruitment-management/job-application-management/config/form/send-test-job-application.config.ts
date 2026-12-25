import { Validators } from '@angular/forms';
import { EDataType, IFormConfig, IFormInputFieldsConfig } from '@shared/types';
import {
  JOB_APPLICATION_TEST_DEFAULTS,
  JOB_APPLICATION_TEST_LIMITS,
  JOB_APPLICATION_TEST_MESSAGES,
} from '../../constants/job-application-test.constants';
import {
  IJobApplicationBankSizeResponseDto,
  IJobApplicationSendTestFormDto,
} from '../../types/job-application-test.dto';
import { mcqLevelLabel } from '@features/recruitment-shared/utils/mcq-level.util';

/**
 * HR sets the test up each time: the levels to draw from first, then the numbers. The most
 * questions is what the whole bank holds; the levels chosen are checked on send.
 */
export const buildSendTestJobApplicationFormConfig = (
  bank: IJobApplicationBankSizeResponseDto
): IFormConfig<IJobApplicationSendTestFormDto> => {
  const maxQuestions = Math.max(
    1,
    Math.min(
      bank.activeQuestionCount,
      JOB_APPLICATION_TEST_LIMITS.MAX_QUESTIONS
    )
  );
  const fields: IFormInputFieldsConfig<IJobApplicationSendTestFormDto> = {
    levels: {
      fieldType: EDataType.MULTI_SELECT,
      id: 'jobApplicationTestLevels',
      fieldName: 'levels',
      label: 'Question Level(s)',
      placeholder: 'Basic, Intermediate or Advanced',
      hint: JOB_APPLICATION_TEST_MESSAGES.LEVELS_HINT,
      multiSelectConfig: {
        optionsDropdown: bank.levels
          .filter(item => item.activeQuestionCount > 0)
          .map(item => ({
            label: JOB_APPLICATION_TEST_MESSAGES.LEVEL_OPTION(
              mcqLevelLabel(item.level),
              item.activeQuestionCount
            ),
            value: item.level,
          })),
        showToggleAll: false,
      },
      validators: [Validators.required],
    },
    questionCount: {
      fieldType: EDataType.NUMBER,
      id: 'jobApplicationTestQuestionCount',
      fieldName: 'questionCount',
      label: 'Number of Questions',
      defaultValue: Math.min(
        JOB_APPLICATION_TEST_DEFAULTS.QUESTION_COUNT,
        maxQuestions
      ),
      numberConfig: {
        minimumBoundaryValue: 1,
        maximumBoundaryValue: maxQuestions,
      },
      validators: [
        Validators.required,
        Validators.min(1),
        Validators.max(maxQuestions),
      ],
    },
    marksPerQuestion: {
      fieldType: EDataType.NUMBER,
      id: 'jobApplicationTestMarksPerQuestion',
      fieldName: 'marksPerQuestion',
      label: 'Marks per Question',
      defaultValue: JOB_APPLICATION_TEST_DEFAULTS.MARKS_PER_QUESTION,
      numberConfig: {
        minimumBoundaryValue: 1,
        maximumBoundaryValue:
          JOB_APPLICATION_TEST_LIMITS.MAX_MARKS_PER_QUESTION,
      },
      validators: [Validators.required, Validators.min(1)],
    },
    passMarks: {
      fieldType: EDataType.NUMBER,
      id: 'jobApplicationTestPassMarks',
      fieldName: 'passMarks',
      label: 'Pass Marks',
      defaultValue: JOB_APPLICATION_TEST_DEFAULTS.PASS_MARKS,
      numberConfig: { minimumBoundaryValue: 0 },
      validators: [Validators.required, Validators.min(0)],
    },
    durationMinutes: {
      fieldType: EDataType.NUMBER,
      id: 'jobApplicationTestDuration',
      fieldName: 'durationMinutes',
      label: 'Time Limit (minutes)',
      defaultValue: JOB_APPLICATION_TEST_DEFAULTS.DURATION_MINUTES,
      numberConfig: {
        minimumBoundaryValue: 1,
        maximumBoundaryValue: JOB_APPLICATION_TEST_LIMITS.MAX_DURATION_MINUTES,
      },
      validators: [Validators.required, Validators.min(1)],
    },
  };
  return { fields };
};
