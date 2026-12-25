import { COMMON_FORM_ACTIONS } from '@shared/config';
import { COMMON_SEARCH_FILTER_FIELDS_CONFIG } from '@shared/config/common-search-filter.config';
import {
  EDataType,
  ETableFilterMatchMode,
  IFormButtonConfig,
  ITableSearchFilterFormConfig,
  ITableSearchFilterInputFieldsConfig,
} from '@shared/types';
import {
  MCQ_ACTIVE_FILTER_DATA,
  MCQ_ANSWER_TYPE_FILTER_DATA,
} from '../../constants/mcq-question.constants';
import { IMcqQuestionGetFormDto } from '../../types/mcq-question.dto';
import { MCQ_LEVEL_DROPDOWN_DATA } from '@features/recruitment-shared/constants/mcq-level.constants';

const SEARCH_FILTER_MCQ_QUESTION_FORM_FIELDS_CONFIG: ITableSearchFilterInputFieldsConfig<
  IMcqQuestionGetFormDto & { globalSearch?: string }
> = {
  isActive: {
    fieldType: EDataType.SELECT,
    id: 'isActive',
    fieldName: 'isActive',
    label: 'Status',
    selectConfig: {
      optionsDropdown: MCQ_ACTIVE_FILTER_DATA,
      showClearButton: true,
    },
    matchmode: ETableFilterMatchMode.EQUALS,
  },
  answerType: {
    fieldType: EDataType.SELECT,
    id: 'answerType',
    fieldName: 'answerType',
    label: 'Answer Type',
    selectConfig: {
      optionsDropdown: MCQ_ANSWER_TYPE_FILTER_DATA,
      showClearButton: true,
    },
    matchmode: ETableFilterMatchMode.EQUALS,
  },
  level: {
    fieldType: EDataType.SELECT,
    id: 'level',
    fieldName: 'level',
    label: 'Level',
    selectConfig: {
      optionsDropdown: MCQ_LEVEL_DROPDOWN_DATA,
      showClearButton: true,
    },
    matchmode: ETableFilterMatchMode.EQUALS,
  },
  globalSearch: {
    ...COMMON_SEARCH_FILTER_FIELDS_CONFIG.globalSearch,
    hint: 'Search the question or its options',
  },
};

const SEARCH_FILTER_MCQ_QUESTION_FORM_BUTTONS_CONFIG: IFormButtonConfig = {
  reset: { ...COMMON_FORM_ACTIONS.RESET },
  submit: { ...COMMON_FORM_ACTIONS.FILTER },
};

export const SEARCH_FILTER_MCQ_QUESTION_FORM_CONFIG: ITableSearchFilterFormConfig<IMcqQuestionGetFormDto> =
  {
    fields: SEARCH_FILTER_MCQ_QUESTION_FORM_FIELDS_CONFIG,
    buttons: SEARCH_FILTER_MCQ_QUESTION_FORM_BUTTONS_CONFIG,
  };
