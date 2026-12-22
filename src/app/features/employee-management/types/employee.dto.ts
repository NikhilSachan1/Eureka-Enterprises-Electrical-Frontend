import * as z from 'zod';
import {
  EmployeeAddRequestSchema,
  EmployeeAddResponseSchema,
  EmployeeChangeStatusRequestSchema,
  EmployeeRejoinRequestSchema,
  EmployeeRejoinResponseSchema,
  EmploymentHistoryResponseSchema,
  EmployeeDeleteRequestSchema,
  EmployeeDeleteResponseSchema,
  EmployeeDetailGetRequestSchema,
  EmployeeDetailGetResponseSchema,
  EmployeeEditRequestSchema,
  EmployeeEditResponseSchema,
  EmployeeGetBaseResponseSchema,
  EmployeeGetNextEmployeeIdResponseSchema,
  EmployeeIdCardGetResponseSchema,
  EmployeePublicIdCardGetResponseSchema,
  EmployeeGetRequestSchema,
  EmployeeGetResponseSchema,
  EmployeeGetStatsResponseSchema,
  EmployeeResetPasswordRequestSchema,
  EmployeeResetPasswordResponseSchema,
  EmployeeSendPasswordLinkRequestSchema,
  EmployeeSendPasswordLinkResponseSchema,
} from '../schemas';
import { ISalaryGrossUiFormField } from '@features/payroll-management/types/payroll.interface';

/*
  Employee Add
*/
export type IEmployeeAddRequestDto = z.infer<typeof EmployeeAddRequestSchema>;
export type IEmployeeAddFormDto = z.input<typeof EmployeeAddRequestSchema>;
export type IEmployeeAddUiFormDto = IEmployeeAddFormDto &
  ISalaryGrossUiFormField &
  Record<string, unknown>;
export type IEmployeeAddResponseDto = z.infer<typeof EmployeeAddResponseSchema>;

/*
  Employee Get
*/
export type IEmployeeGetRequestDto = z.infer<typeof EmployeeGetRequestSchema>;
export type IEmployeeGetFormDto = z.input<typeof EmployeeGetRequestSchema>;
export type IEmployeeGetResponseDto = z.infer<typeof EmployeeGetResponseSchema>;
export type IEmployeeGetBaseResponseDto = z.infer<
  typeof EmployeeGetBaseResponseSchema
>;
export type IEmployeeGetStatsResponseDto = z.infer<
  typeof EmployeeGetStatsResponseSchema
>;

/*
  Employee Delete
*/
export type IEmployeeDeleteRequestDto = z.infer<
  typeof EmployeeDeleteRequestSchema
>;
export type IEmployeeDeleteFormDto = z.input<
  typeof EmployeeDeleteRequestSchema
>;
export type IEmployeeDeleteResponseDto = z.infer<
  typeof EmployeeDeleteResponseSchema
>;

/*
  Employee Detail Get
*/
export type IEmployeeDetailGetRequestDto = z.infer<
  typeof EmployeeDetailGetRequestSchema
>;
export type IEmployeeDetailGetFormDto = z.input<
  typeof EmployeeDetailGetRequestSchema
>;
export type IEmployeeDetailGetResponseDto = z.infer<
  typeof EmployeeDetailGetResponseSchema
>;

/*
  Employee Id Card
*/
export type IEmployeeIdCardGetResponseDto = z.infer<
  typeof EmployeeIdCardGetResponseSchema
>;
export type IEmployeePublicIdCardGetResponseDto = z.infer<
  typeof EmployeePublicIdCardGetResponseSchema
>;

/*
  Employee Get Next Employee Id
*/
export type IEmployeeGetNextEmployeeIdResponseDto = z.infer<
  typeof EmployeeGetNextEmployeeIdResponseSchema
>;

/*
  Employee Send Password Link
*/
export type IEmployeeSendPasswordLinkRequestDto = z.infer<
  typeof EmployeeSendPasswordLinkRequestSchema
>;
export type IEmployeeSendPasswordLinkFormDto = z.input<
  typeof EmployeeSendPasswordLinkRequestSchema
>;
export type IEmployeeSendPasswordLinkResponseDto = z.infer<
  typeof EmployeeSendPasswordLinkResponseSchema
>;

/*
  Employee Reset Password
*/
export type IEmployeeResetPasswordRequestDto = z.infer<
  typeof EmployeeResetPasswordRequestSchema
>;
export type IEmployeeResetPasswordFormDto = z.input<
  typeof EmployeeResetPasswordRequestSchema
>;
export type IEmployeeResetPasswordResponseDto = z.infer<
  typeof EmployeeResetPasswordResponseSchema
>;

/*
  Employee Edit
*/
export type IEmployeeEditRequestDto = z.infer<typeof EmployeeEditRequestSchema>;
export type IEmployeeEditFormDto = z.input<typeof EmployeeEditRequestSchema>;
export type IEmployeeEditResponseDto = z.infer<
  typeof EmployeeEditResponseSchema
>;

/*
  Status change (non-employee accounts use it)
*/
export type IEmployeeChangeStatusFormDto = z.input<
  typeof EmployeeChangeStatusRequestSchema
>;

/*
  Employment history
*/
export type IEmploymentHistoryResponseDto = z.infer<
  typeof EmploymentHistoryResponseSchema
>;
export type IEmploymentPeriodDto =
  IEmploymentHistoryResponseDto['periods'][number];

/*
  Employee Rejoin
*/
export type IEmployeeRejoinRequestDto = z.infer<
  typeof EmployeeRejoinRequestSchema
>;
export type IEmployeeRejoinResponseDto = z.infer<
  typeof EmployeeRejoinResponseSchema
>;
