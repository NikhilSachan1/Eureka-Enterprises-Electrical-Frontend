import { formatCareerDateTime } from '@features/recruitment-shared/utils/recruitment-format.util';
import { EOfferActorType } from '@features/recruitment-shared/types/candidate-offer.enum';
import { IJobApplicationCardStep } from '@features/recruitment-shared/types/recruitment-card.interface';
import { RECRUITMENT_CARD_VIEWER_TEXT } from '../constants/recruitment-card.constants';
import { IRecruitmentCardContext } from '../types/recruitment-card.interface';
import { ERecruitmentViewer } from '../types/recruitment-card.enum';

/** "10 Dec 2026, 3:00 pm", the same on every card. */
export const cardTime = (at: string): string => formatCareerDateTime(at);

export const timeOf = (at: string): number => new Date(at).getTime();

/** The candidate, as this reader names them: their name for HR, "You" for the candidate. */
export const candidateLabel = (ctx: IRecruitmentCardContext): string =>
  RECRUITMENT_CARD_VIEWER_TEXT[ctx.viewer].candidate(ctx.candidateName);

/** Who did an offer or letter step: "You" to the candidate for their own, nobody for the system, else the name. */
export const actorLabel = (
  ctx: IRecruitmentCardContext,
  actorType: EOfferActorType,
  actorName: string
): string | null =>
  actorType === EOfferActorType.SYSTEM
    ? null
    : actorType === EOfferActorType.CANDIDATE &&
        ctx.viewer === ERecruitmentViewer.CANDIDATE
      ? candidateLabel(ctx)
      : actorName;

/** Steps in time order, oldest first. */
export const stepsInOrder = (
  dated: { at: string; step: IJobApplicationCardStep }[]
): IJobApplicationCardStep[] =>
  [...dated].sort((a, b) => timeOf(a.at) - timeOf(b.at)).map(item => item.step);

/** Events oldest first. */
export const oldestFirst = <T extends { at: string }>(events: T[]): T[] =>
  [...events].sort((a, b) => timeOf(a.at) - timeOf(b.at));
