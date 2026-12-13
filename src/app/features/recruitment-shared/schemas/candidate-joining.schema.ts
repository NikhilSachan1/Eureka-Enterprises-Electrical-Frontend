import * as z from 'zod';
import { uuidField } from '@shared/schemas';
import { EOfferActorType } from '../types/candidate-offer.enum';
import {
  EJoiningEventKind,
  EJoiningStatus,
} from '../types/candidate-joining.enum';

export const JoiningEventSchema = z.looseObject({
  kind: z.enum(EJoiningEventKind),
  at: z.string(),
  actorType: z.enum(EOfferActorType),
  actorName: z.string(),
  note: z.string().nullable(),
  issueNumber: z.number().int().positive(),
  /** Only when the candidate joined. */
  employeeId: z.string().nullable(),
});

/** The joining letter as both HR and the candidate see it. */
export const JoiningViewSchema = z.looseObject({
  id: uuidField,
  offerId: uuidField,
  status: z.enum(EJoiningStatus),
  /** 2 and up after the offer terms changed. */
  issueNumber: z.number().int().positive(),
  refNumber: z.string(),
  issuedAt: z.string(),
  sentByName: z.string(),
  acceptedAt: z.string().nullable(),
  joinedAt: z.string().nullable(),
  joiningDate: z.string(),
  employeeId: z.string().nullable(),
  events: z.array(JoiningEventSchema),
});

/** GET career/offers/:id/joining */
export const CandidateJoiningResponseSchema = z.looseObject({
  joining: JoiningViewSchema.extend({ canAccept: z.boolean() }).nullable(),
});

/** A short-lived link to the letter PDF. */
export const JoiningLetterLinkSchema = z.looseObject({
  url: z.string(),
  key: z.string(),
});

export const JoiningMessageResponseSchema = z.looseObject({
  message: z.string(),
});
