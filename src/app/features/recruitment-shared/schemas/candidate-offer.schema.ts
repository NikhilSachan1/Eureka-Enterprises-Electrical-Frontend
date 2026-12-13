import * as z from 'zod';
import {
  EJoiningEventKind,
  EJoiningStatus,
} from '../types/candidate-joining.enum';
import { uuidField } from '@shared/schemas';
import {
  EOfferActorType,
  EOfferAmendField,
  EOfferEventKind,
  EOfferStatus,
} from '../types/candidate-offer.enum';

/** Monthly figures, worked out from the payroll rules when the offer was sent. */
export const OfferSalarySchema = z.looseObject({
  basicSalary: z.number(),
  hra: z.number(),
  conveyanceAllowance: z.number(),
  medicalAllowance: z.number(),
  specialAllowance: z.number(),
  pfApplicable: z.boolean(),
  grossSalary: z.number(),
  employeePf: z.number(),
  employeeEsic: z.number(),
  totalDeductions: z.number(),
  netSalary: z.number(),
  employerPf: z.number(),
  employerEsic: z.number(),
  ctc: z.number(),
  annualCtc: z.number(),
});

export const OfferCounterSchema = z.looseObject({
  /** Null when the candidate did not ask for a different salary. */
  expectedGross: z.number().nullable(),
  joiningDate: z.string().nullable(),
  noticePeriodDays: z.number().int().nullable().optional(),
  message: z.string(),
  at: z.string(),
});

/** The terms of one version; HR and the candidate both see them. */
export const OfferTermsSchema = z.looseObject({
  id: uuidField,
  version: z.number().int().positive(),
  status: z.enum(EOfferStatus),
  isExpired: z.boolean(),
  /** The designation's label. */
  designation: z.string(),
  /** The code from the designation list; older offers hold free text. */
  designationCode: z.string().optional(),
  workLocation: z.string().nullable(),
  joiningDate: z.string(),
  validUntil: z.string(),
  isProbation: z.boolean(),
  probationMonths: z.number().int().nullable(),
  probationNoticeDays: z.number().int().nullable(),
  noticePeriodDays: z.number().int(),
  terms: z.string().nullable(),
  salary: OfferSalarySchema,
  counter: OfferCounterSchema.nullable(),
  sentAt: z.string(),
  sentByName: z.string(),
});

const OfferTermValueSchema = z
  .union([z.string(), z.number(), z.boolean()])
  .nullable();

/** One term HR changed after acceptance: dates "YYYY-MM-DD", the designation by its label. */
export const OfferTermChangeSchema = z.looseObject({
  field: z.enum(EOfferAmendField),
  from: OfferTermValueSchema,
  to: OfferTermValueSchema,
});

export const OfferEventSchema = z.looseObject({
  kind: z.enum(EOfferEventKind),
  at: z.string(),
  actorType: z.enum(EOfferActorType),
  actorName: z.string(),
  note: z.string().nullable(),
  /** Only for a change of terms. */
  changes: z.array(OfferTermChangeSchema).default([]),
});

/** The newest offer on a My applications card. */
export const CandidateOfferSummarySchema = OfferTermsSchema.extend({
  canRespond: z.boolean(),
  /** Where the joining letter stands, once HR sends it. */
  joiningStatus: z.enum(EJoiningStatus).nullable().default(null),
  /** This version's steps, oldest first. */
  events: z.array(OfferEventSchema).default([]),
  /** The live joining letter's steps, oldest first. */
  joiningEvents: z
    .array(
      z.looseObject({
        kind: z.enum(EJoiningEventKind),
        at: z.string(),
        actorType: z.enum(EOfferActorType),
        actorName: z.string(),
        note: z.string().nullable(),
      })
    )
    .default([]),
});

/** GET career/offers/:id */
export const CandidateOfferViewSchema = CandidateOfferSummarySchema.extend({
  jobTitle: z.string(),
  events: z.array(OfferEventSchema),
});

export const CandidateOfferDeclineRequestSchema = z
  .object({ reason: z.string().trim().min(1) })
  .strict();

export const CandidateOfferCounterRequestSchema = z
  .object({
    expectedGross: z.number().positive().optional(),
    joiningDate: z.string().optional(),
    noticePeriodDays: z.number().int().nonnegative().optional(),
    message: z.string().trim().min(1),
  })
  .strict();

/** Accepting an offer or appointment letter: "I have read the company policies". */
export const AcceptLetterRequestSchema = z
  .object({ policyAccepted: z.literal(true) })
  .strict();

/** A link to a letter PDF. */
export const OfferLetterLinkSchema = z.looseObject({
  url: z.string().min(1),
  key: z.string().min(1),
});

export const CandidateOfferMessageResponseSchema = z.looseObject({
  message: z.string(),
});
