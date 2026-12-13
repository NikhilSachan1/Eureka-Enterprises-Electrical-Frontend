import { formatOfferDay } from '@features/recruitment-shared/utils/candidate-offer.util';
import { toJoiningCardBody } from '@features/recruitment-shared/utils/joining-card.util';
import {
  ERecruitmentViewer,
  EJobApplicationStageTone,
} from '@features/recruitment-shared/types/recruitment-card.enum';
import { EJoiningStatus } from '@features/recruitment-shared/types/candidate-joining.enum';
import { IJoiningViewDto } from '@features/recruitment-shared/types/candidate-joining.dto';
import {
  JOB_APPLICATION_JOINING_MESSAGES,
  JOB_APPLICATION_JOINING_STATUS,
} from '../constants/job-application-joining.constants';
import { IJobApplicationJoiningPanelDto } from '../types/job-application-joining.dto';
import { IJobApplicationJoiningView } from '../types/job-application-joining.interface';

const TEXT = JOB_APPLICATION_JOINING_MESSAGES;

/** The letter's pill: an accepted letter on or after the joining day needs HR. */
export const joiningStatusMeta = (
  panel: IJobApplicationJoiningPanelDto,
  joining: IJoiningViewDto
): { label: string; tone: EJobApplicationStageTone } => {
  const meta = JOB_APPLICATION_JOINING_STATUS[joining.status];
  return joining.status === EJoiningStatus.ACCEPTED && panel.canMarkJoined
    ? { ...meta, tone: EJobApplicationStageTone.ACTION }
    : meta;
};

/** The joining panel: the letter card, or why there is none yet. */
export const toJobApplicationJoiningView = (
  panel: IJobApplicationJoiningPanelDto
): IJobApplicationJoiningView => {
  const { joining } = panel;
  const status = joining ? joiningStatusMeta(panel, joining) : null;
  return {
    card:
      joining && status
        ? {
            title: TEXT.CARD_TITLE,
            subtitle: TEXT.SUBTITLE(joining.refNumber, joining.issueNumber),
            statusLabel: status.label,
            statusTone: status.tone,
            ...toJoiningCardBody(
              {
                joiningDate: joining.joiningDate,
                refNumber: joining.refNumber,
                issuedAt: joining.issuedAt,
                acceptedAt: joining.acceptedAt,
                joinedAt: joining.joinedAt,
                employeeId: joining.employeeId,
                nextEmployeeId: panel.nextEmployeeId,
                designation: null,
                workLocation: null,
                events: joining.events,
              },
              { viewer: ERecruitmentViewer.HR, candidateName: '' }
            ),
          }
        : null,
    canPreview: !!panel.offerId && !joining,
    canSend: panel.canSend,
    canMarkJoined: panel.canMarkJoined,
    markJoinedLockedReason:
      joining?.status === EJoiningStatus.ACCEPTED && panel.isBeforeJoiningDate
        ? TEXT.MARK_JOINED_LOCKED(formatOfferDay(joining.joiningDate))
        : null,
    emptyText: !panel.joiningDate
      ? TEXT.NOT_READY
      : panel.canSend
        ? TEXT.READY(formatOfferDay(panel.joiningDate))
        : panel.isBeforeJoiningDate
          ? TEXT.SEND_LOCKED(formatOfferDay(panel.joiningDate))
          : TEXT.NOT_READY,
  };
};
