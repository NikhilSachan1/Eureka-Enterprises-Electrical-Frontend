import * as z from 'zod';
import {
  CompanyProfitabilityGetRequestSchema,
  CompanyProfitabilityGetResponseSchema,
} from '../schemas/get-company-profitability.schema';

export type ICompanyProfitabilityGetFormDto = z.input<
  typeof CompanyProfitabilityGetRequestSchema
>;
export type ICompanyProfitabilityGetResponseDto = z.infer<
  typeof CompanyProfitabilityGetResponseSchema
>;
export type ICompanyPnlRowDto =
  ICompanyProfitabilityGetResponseDto['rows'][number];
