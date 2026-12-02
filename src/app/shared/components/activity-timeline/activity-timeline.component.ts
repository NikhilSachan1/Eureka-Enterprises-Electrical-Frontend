import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { APP_CONFIG } from '@core/config';
import { BankDetailsCellComponent } from '@shared/components/bank-details-cell/bank-details-cell.component';
import { TimelineComponent } from '@shared/components/timeline/timeline.component';
import { ICONS } from '@shared/constants';
import { AvatarService, GalleryService } from '@shared/services';
import {
  EBankDetailsDisplayMode,
  ETimelineAlign,
  ETimelineLayout,
  IActivityTimelineEvent,
  IGalleryInputData,
  ITimelineConfig,
} from '@shared/types';

/**
 * Activity timeline of a record: a context card (avatar, title, subtitle) and one card per
 * event with who did it, when and its details. Shows an empty state, or a placeholder while loading.
 */
@Component({
  selector: 'app-activity-timeline',
  imports: [DatePipe, TimelineComponent, BankDetailsCellComponent],
  templateUrl: './activity-timeline.component.html',
  styleUrl: './activity-timeline.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActivityTimelineComponent {
  private readonly avatarService = inject(AvatarService);
  private readonly galleryService = inject(GalleryService);

  readonly contextTitle = input.required<string>();
  readonly contextSubtitle = input<string | null | undefined>();
  readonly events = input.required<IActivityTimelineEvent[]>();
  readonly loading = input(false);
  readonly emptyTitle = input('No activity yet');
  readonly emptyText = input('Actions will appear here once recorded.');

  protected readonly ICONS = ICONS;
  protected readonly EBankDetailsDisplayMode = EBankDetailsDisplayMode;
  protected readonly dateFormat = APP_CONFIG.DATE_FORMATS.DEFAULT_WITH_TIME;
  protected readonly dateLocale = APP_CONFIG.DATE_FORMATS.DISPLAY_LOCALE;

  protected readonly avatarUrl = computed(() => {
    const subtitle = this.contextSubtitle()?.trim();
    const name = [subtitle, this.contextTitle()].find(Boolean) ?? '';
    return this.avatarService.getAvatarFromName(name);
  });

  protected readonly timelineConfig = computed(
    (): Partial<ITimelineConfig> => ({
      value: this.events(),
      layout: ETimelineLayout.VERTICAL,
      align: ETimelineAlign.LEFT,
    })
  );

  protected viewTimelineAttachments(
    attachmentKeys: string[] | undefined
  ): void {
    const keys = attachmentKeys?.map(key => key.trim()).filter(Boolean) ?? [];

    if (!keys.length) {
      return;
    }

    const media: IGalleryInputData[] = keys.map(mediaKey => ({
      mediaKey,
      actualMediaUrl: '',
    }));

    this.galleryService.show(media);
  }
}
