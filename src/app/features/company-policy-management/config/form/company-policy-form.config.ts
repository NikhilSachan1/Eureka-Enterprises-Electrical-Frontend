import { Validators } from '@angular/forms';
import { COMMON_FORM_ACTIONS } from '@shared/config';
import { editorRequiredValidator } from '@shared/utility/validators.util';
import {
  EDataType,
  EEditorToolbarOption,
  IFormButtonConfig,
  IFormConfig,
  IInputFieldsConfig,
} from '@shared/types';
import { COMPANY_POLICY_LIMITS } from '../../constants/company-policy.constants';
import {
  ICompanyPolicyAddFormDto,
  ICompanyPolicyEditFormDto,
} from '../../types/company-policy.dto';

const TITLE_FIELD: Partial<IInputFieldsConfig> = {
  fieldType: EDataType.TEXT,
  id: 'companyPolicyTitle',
  fieldName: 'title',
  label: 'Title',
  placeholder: 'e.g. Leave Policy',
  textConfig: { maximumInputLength: COMPANY_POLICY_LIMITS.TITLE_MAX_LENGTH },
  validators: [
    Validators.required,
    Validators.maxLength(COMPANY_POLICY_LIMITS.TITLE_MAX_LENGTH),
  ],
};

const CONTENT_FIELD: Partial<IInputFieldsConfig> = {
  fieldType: EDataType.EDITOR,
  id: 'companyPolicyContent',
  fieldName: 'content',
  label: 'Policy Text',
  placeholder: 'Write the policy here',
  editorConfig: {
    height: '420px',
    toolbarFilter: {
      include: [
        EEditorToolbarOption.HEADER,
        EEditorToolbarOption.SIZE,
        EEditorToolbarOption.LIST,
        EEditorToolbarOption.ALIGNMENT,
        EEditorToolbarOption.BOLD,
        EEditorToolbarOption.ITALIC,
        EEditorToolbarOption.LINK,
        EEditorToolbarOption.COLOR,
      ],
    },
  },
  validators: [editorRequiredValidator()],
};

const NOTE_FIELD: Partial<IInputFieldsConfig> = {
  fieldType: EDataType.TEXT_AREA,
  id: 'companyPolicyNote',
  fieldName: 'note',
  label: 'What changed (kept in the history)',
  placeholder: 'Optional, e.g. Paid leave raised from 12 to 15 days',
  textAreaConfig: { rows: 2, autoResize: true },
  validators: [Validators.maxLength(COMPANY_POLICY_LIMITS.NOTE_MAX_LENGTH)],
};

const ADD_COMPANY_POLICY_FORM_BUTTONS_CONFIG: IFormButtonConfig = {
  reset: { ...COMMON_FORM_ACTIONS.RESET },
  submit: {
    ...COMMON_FORM_ACTIONS.SUBMIT,
    label: 'Add Policy',
    tooltip: 'Save and publish this policy',
  },
};

const EDIT_COMPANY_POLICY_FORM_BUTTONS_CONFIG: IFormButtonConfig = {
  reset: { ...COMMON_FORM_ACTIONS.RESET },
  submit: {
    ...COMMON_FORM_ACTIONS.SUBMIT,
    label: 'Save New Version',
    tooltip: 'Save the changes as a new version',
  },
};

export const ADD_COMPANY_POLICY_FORM_CONFIG: IFormConfig<ICompanyPolicyAddFormDto> =
  {
    fields: { title: TITLE_FIELD, content: CONTENT_FIELD },
    buttons: ADD_COMPANY_POLICY_FORM_BUTTONS_CONFIG,
  };

export const EDIT_COMPANY_POLICY_FORM_CONFIG: IFormConfig<ICompanyPolicyEditFormDto> =
  {
    fields: { title: TITLE_FIELD, content: CONTENT_FIELD, note: NOTE_FIELD },
    buttons: EDIT_COMPANY_POLICY_FORM_BUTTONS_CONFIG,
  };
