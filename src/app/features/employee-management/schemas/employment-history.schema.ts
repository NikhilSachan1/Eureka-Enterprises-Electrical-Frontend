import * as z from 'zod';
import {
  EExitType,
  EResignationStatus,
} from '@features/resignation-management/types/resignation.enum';
import { EFinalSettlementStatus } from '@features/final-settlement-management/types/final-settlement.enum';

const day = z.string().nullable();

const PeriodExitSchema = z.looseObject({
  resignationId: z.string(),
  type: z.enum(EExitType),
  status: z.enum(EResignationStatus),
  on: day,
  settlement: z
    .looseObject({
      id: z.string(),
      status: z.enum(EFinalSettlementStatus),
      closedAt: z.string().nullable(),
    })
    .nullable(),
});

/** Every time the employee worked here, the latest first. */
export const EmploymentHistoryResponseSchema = z.looseObject({
  periods: z.array(
    z.looseObject({
      joinedOn: day,
      leftOn: day,
      isCurrent: z.boolean(),
      exit: PeriodExitSchema.nullable(),
      rejoin: z
        .looseObject({
          on: z.string(),
          at: z.string(),
          byName: z.string().nullable(),
        })
        .nullable(),
    })
  ),
});
