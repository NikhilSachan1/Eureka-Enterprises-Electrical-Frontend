import { Validators } from '@angular/forms';
import { EDataType, IFormConfig, IInputFieldsConfig } from '@shared/types';
import { CAREER_DOCUMENT_FIELDS } from '../../constants/career-profile.constants';
import {
  ICandidateDocumentRuleDto,
  ICandidateDocumentsFormDto,
} from '../../types/candidate-profile.dto';
import { ECandidateProfileSection } from '@features/recruitment-shared/types/candidate-profile.enum';
import { toFileExtensions } from '../../utils/candidate-profile.util';
import { CANDIDATE_IDENTITY_FORM_FIELDS } from './candidate-profile-identity.config';

/**
 * One upload field, the standard ERP attachment field. Required when the API needs the
 * file; an optional card becomes required once its number is typed.
 */
const toFileFieldConfig = (
  rule: ICandidateDocumentRuleDto,
  fieldName: string,
  isFresher: boolean
): Partial<IInputFieldsConfig> => {
  const isRequired = rule.isRequired && (rule.isForFreshers || !isFresher);
  return {
    fieldType: EDataType.ATTACHMENTS,
    id: `career-document-${fieldName}`,
    fieldName,
    label: rule.label,
    fileConfig: {
      fileLimit: rule.maxFiles,
      maxFileSize: rule.maxSizeBytes,
      acceptFileTypes: toFileExtensions(rule.mimeTypes),
      multipleFiles: rule.maxFiles > 1,
    },
    validators: isRequired ? [Validators.required] : [],
    conditionalValidators:
      !rule.isRequired && rule.numberField
        ? [
            {
              dependsOn: rule.numberField,
              shouldApply: (value: unknown) => Boolean(value),
              validators: [Validators.required],
            },
          ]
        : undefined,
  };
};

/** The documents step: ID numbers (as add-employee) plus every file. */
export const buildCandidateDocumentsFormConfig = (
  rules: ICandidateDocumentRuleDto[],
  isFresher: boolean
): IFormConfig<ICandidateDocumentsFormDto> => {
  const fileFields = Object.fromEntries(
    rules
      .filter(rule => rule.section === ECandidateProfileSection.DOCUMENTS)
      .flatMap(rule => {
        const fieldName = CAREER_DOCUMENT_FIELDS[rule.type];
        return fieldName
          ? [[fieldName, toFileFieldConfig(rule, fieldName, isFresher)]]
          : [];
      })
  );
  return {
    fields: {
      ...CANDIDATE_IDENTITY_FORM_FIELDS,
      ...fileFields,
    } as IFormConfig<ICandidateDocumentsFormDto>['fields'],
  };
};
