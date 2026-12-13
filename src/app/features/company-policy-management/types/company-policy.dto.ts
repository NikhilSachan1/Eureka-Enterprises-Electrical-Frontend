import * as z from 'zod';
import {
  CompanyPolicyAddRequestSchema,
  CompanyPolicyAddResponseSchema,
  CompanyPolicyChangeStatusRequestSchema,
  CompanyPolicyEditRequestSchema,
  CompanyPolicyManageSchema,
  CompanyPolicyMessageResponseSchema,
  CompanyPolicyReorderRequestSchema,
  CompanyPolicyVersionSchema,
  CompanyPolicyViewSchema,
} from '../schemas/company-policy.schema';

export type ICompanyPolicyViewDto = z.infer<typeof CompanyPolicyViewSchema>;
export type ICompanyPolicyManageDto = z.infer<typeof CompanyPolicyManageSchema>;
export type ICompanyPolicyVersionDto = z.infer<
  typeof CompanyPolicyVersionSchema
>;

export type ICompanyPolicyAddFormDto = Required<
  z.input<typeof CompanyPolicyAddRequestSchema>
>;
export type ICompanyPolicyEditFormDto = Required<
  z.input<typeof CompanyPolicyEditRequestSchema>
>;
export type ICompanyPolicyChangeStatusRequestDto = z.input<
  typeof CompanyPolicyChangeStatusRequestSchema
>;
export type ICompanyPolicyReorderRequestDto = z.input<
  typeof CompanyPolicyReorderRequestSchema
>;
export type ICompanyPolicyMessageResponseDto = z.infer<
  typeof CompanyPolicyMessageResponseSchema
>;
export type ICompanyPolicyAddResponseDto = z.infer<
  typeof CompanyPolicyAddResponseSchema
>;
