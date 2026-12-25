import { Validators } from '@angular/forms';
import { COMMON_FORM_ACTIONS } from '@shared/config';
import {
  EDataType,
  IFormButtonConfig,
  IFormConfig,
  IFormInputFieldsConfig,
  IInputFieldsConfig,
} from '@shared/types';
import {
  MCQ_CORRECT_OPTION_DATA,
  MCQ_QUESTION_LIMITS,
} from '../../constants/mcq-question.constants';
import { IMcqQuestionUpsertFormDto } from '../../types/mcq-question.dto';
import { EMcqOptionLetter } from '../../types/mcq-question.enum';
import { MCQ_LEVEL_DROPDOWN_DATA } from '@features/recruitment-shared/constants/mcq-level.constants';

const optionField = (
  letter: EMcqOptionLetter,
  isRequired: boolean
): Partial<IInputFieldsConfig> => ({
  fieldType: EDataType.TEXT,
  id: `mcqOption${letter}`,
  fieldName: `option${letter}`,
  label: `Option ${letter}`,
  placeholder: isRequired ? undefined : 'Optional',
  textConfig: { maximumInputLength: MCQ_QUESTION_LIMITS.OPTION_MAX_LENGTH },
  validators: [
    ...(isRequired ? [Validators.required] : []),
    Validators.maxLength(MCQ_QUESTION_LIMITS.OPTION_MAX_LENGTH),
  ],
});

const MCQ_QUESTION_FORM_FIELDS_CONFIG: IFormInputFieldsConfig<IMcqQuestionUpsertFormDto> =
  {
    question: {
      fieldType: EDataType.TEXT_AREA,
      id: 'mcqQuestion',
      fieldName: 'question',
      label: 'Question',
      textAreaConfig: { rows: 3, autoResize: true },
      validators: [
        Validators.required,
        Validators.maxLength(MCQ_QUESTION_LIMITS.QUESTION_MAX_LENGTH),
      ],
    },
    optionA: optionField(EMcqOptionLetter.A, true),
    optionB: optionField(EMcqOptionLetter.B, true),
    optionC: optionField(EMcqOptionLetter.C, false),
    optionD: optionField(EMcqOptionLetter.D, false),
    correctOptions: {
      fieldType: EDataType.MULTI_SELECT,
      id: 'mcqCorrectOptions',
      fieldName: 'correctOptions',
      label: 'Correct Answer(s)',
      multiSelectConfig: {
        optionsDropdown: MCQ_CORRECT_OPTION_DATA,
        showToggleAll: false,
      },
      validators: [Validators.required],
    },
    level: {
      fieldType: EDataType.SELECT,
      id: 'mcqLevel',
      fieldName: 'level',
      label: 'Level',
      placeholder: 'Basic, Intermediate or Advanced',
      selectConfig: { optionsDropdown: MCQ_LEVEL_DROPDOWN_DATA },
      validators: [Validators.required],
    },
    explanation: {
      fieldType: EDataType.TEXT_AREA,
      id: 'mcqExplanation',
      fieldName: 'explanation',
      label: 'Why This Is Correct',
      placeholder:
        'Optional. Shown to the candidate with the answers after the test',
      textAreaConfig: { rows: 3, autoResize: true },
      validators: [
        Validators.maxLength(MCQ_QUESTION_LIMITS.EXPLANATION_MAX_LENGTH),
      ],
    },
  };

const ADD_MCQ_QUESTION_FORM_BUTTONS_CONFIG: IFormButtonConfig = {
  reset: { ...COMMON_FORM_ACTIONS.RESET },
  submit: {
    ...COMMON_FORM_ACTIONS.SUBMIT,
    label: 'Add Question',
    tooltip: 'Save the question to the bank',
  },
};

const EDIT_MCQ_QUESTION_FORM_BUTTONS_CONFIG: IFormButtonConfig = {
  reset: { ...COMMON_FORM_ACTIONS.RESET },
  submit: {
    ...COMMON_FORM_ACTIONS.SUBMIT,
    label: 'Update Question',
    tooltip: 'Save the changes to this question',
  },
};

export const ADD_MCQ_QUESTION_FORM_CONFIG: IFormConfig<IMcqQuestionUpsertFormDto> =
  {
    fields: MCQ_QUESTION_FORM_FIELDS_CONFIG,
    buttons: ADD_MCQ_QUESTION_FORM_BUTTONS_CONFIG,
  };

export const EDIT_MCQ_QUESTION_FORM_CONFIG: IFormConfig<IMcqQuestionUpsertFormDto> =
  {
    fields: MCQ_QUESTION_FORM_FIELDS_CONFIG,
    buttons: EDIT_MCQ_QUESTION_FORM_BUTTONS_CONFIG,
  };
