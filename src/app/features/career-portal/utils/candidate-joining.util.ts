import { CAREER_JOINING_TEXT } from '../constants/career-joining.constants';
import { ICandidateJoiningDto } from '../types/candidate-joining.dto';
import { ICareerJoiningView } from '../types/career-joining.interface';
import { formatOfferDateTime, formatOfferDay } from './candidate-offer.util';

const TEXT = CAREER_JOINING_TEXT;

/** The joining letter card: status, dates and what happened, oldest first. */
export const toCareerJoiningView = (
  joining: ICandidateJoiningDto
): ICareerJoiningView => {
  const status = TEXT.STATUS[joining.status];
  return {
    statusLabel: status.label,
    statusTone: status.tone,
    refNumber: joining.refNumber,
    issuedOn: formatOfferDateTime(joining.issuedAt),
    joiningOn: formatOfferDay(joining.joiningDate),
    acceptedOn: joining.acceptedAt
      ? formatOfferDateTime(joining.acceptedAt)
      : null,
    employeeId: joining.employeeId,
    reissueNote:
      joining.canAccept && joining.issueNumber > 1
        ? TEXT.REISSUED(joining.issueNumber)
        : null,
    canAccept: joining.canAccept,
    events: [...joining.events]
      .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime())
      .map(event => ({
        title: TEXT.EVENT[event.kind],
        note: event.note,
        byLine: TEXT.BY(event.actorName, formatOfferDateTime(event.at)),
      })),
  };
};
