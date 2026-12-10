import { EButtonActionType, IDialogActionConfig } from '@shared/types';
import { DELETE_CONFIRMATION_DIALOG_CONFIG } from '@shared/config';
import { DeleteMcqQuestionComponent } from '../../components/delete-mcq-question/delete-mcq-question.component';
import { ChangeStatusMcqQuestionComponent } from '../../components/change-status-mcq-question/change-status-mcq-question.component';

export const MCQ_QUESTION_ACTION_CONFIG_MAP: Record<
  string,
  IDialogActionConfig
> = {
  [EButtonActionType.DELETE]: {
    dialogConfig: {
      ...DELETE_CONFIRMATION_DIALOG_CONFIG,
      message:
        'Tests already sent keep their own copy, so they are not affected.',
    },
    dynamicComponent: DeleteMcqQuestionComponent,
  },
  [EButtonActionType.CHANGE_STATUS]: {
    dialogConfig: {
      header: 'Change question status',
      message: 'Only active questions are picked for new tests.',
    },
    dynamicComponent: ChangeStatusMcqQuestionComponent,
  },
};
