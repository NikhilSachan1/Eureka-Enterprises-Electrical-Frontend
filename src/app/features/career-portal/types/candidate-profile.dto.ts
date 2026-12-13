import * as z from 'zod';
import {
  CandidateBankRequestSchema,
  CandidateDocumentRuleSchema,
  CandidateDocumentSchema,
  CandidateDocumentUrlResponseSchema,
  CandidateDocumentsFormSchema,
  CandidateEducationEntryFormSchema,
  CandidateEducationExperienceRequestSchema,
  CandidateEducationSchema,
  CandidateExperienceEntryFormSchema,
  CandidateExperienceSchema,
  CandidateIdentityRequestSchema,
  CandidateIdentitySchema,
  CandidatePersonalRequestSchema,
  CandidateProfileCompletionSchema,
  CandidateProfileOptionsResponseSchema,
  CandidateProfileResponseSchema,
  CandidateSalaryNoticeRequestSchema,
  CandidateSkillsFormSchema,
} from '@features/recruitment-shared/schemas/candidate-profile.schema';

// Form values. Required<> so every field has a config; empty fields hold null.
export type ICandidatePersonalFormDto = Required<
  z.input<typeof CandidatePersonalRequestSchema>
>;
export type ICandidateEducationEntryFormDto = Required<
  z.input<typeof CandidateEducationEntryFormSchema>
>;
export type ICandidateExperienceEntryFormDto = Required<
  z.input<typeof CandidateExperienceEntryFormSchema>
>;
export type ICandidateSkillsFormDto = Required<
  z.input<typeof CandidateSkillsFormSchema>
>;
export type ICandidateSalaryNoticeFormDto = Required<
  z.input<typeof CandidateSalaryNoticeRequestSchema>
>;
export type ICandidateIdentityFormDto = Required<
  z.input<typeof CandidateIdentityRequestSchema>
>;

export type ICandidateBankFormDto = Required<
  z.input<typeof CandidateBankRequestSchema>
>;
export type ICandidateDocumentsFormDto = Required<
  z.input<typeof CandidateDocumentsFormSchema>
>;

// API shapes
export type ICandidateIdentityDto = z.infer<typeof CandidateIdentitySchema>;
export type ICandidateEducationDto = z.infer<typeof CandidateEducationSchema>;
export type ICandidateExperienceDto = z.infer<typeof CandidateExperienceSchema>;
export type ICandidateEducationExperienceRequestDto = z.infer<
  typeof CandidateEducationExperienceRequestSchema
>;
export type ICandidateDocumentDto = z.infer<typeof CandidateDocumentSchema>;
export type ICandidateDocumentRuleDto = z.infer<
  typeof CandidateDocumentRuleSchema
>;
export type ICandidateProfileCompletionDto = z.infer<
  typeof CandidateProfileCompletionSchema
>;
export type ICandidateProfileDto = z.infer<
  typeof CandidateProfileResponseSchema
>;
export type ICandidateProfileOptionsDto = z.infer<
  typeof CandidateProfileOptionsResponseSchema
>;
export type ICandidateDocumentUrlDto = z.infer<
  typeof CandidateDocumentUrlResponseSchema
>;
