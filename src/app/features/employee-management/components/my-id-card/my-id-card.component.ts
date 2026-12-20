import {
  ChangeDetectionStrategy,
  Component,
  computed,
  viewChild,
} from '@angular/core';
import {
  MY_ID_CARD_DOWNLOAD_BUTTON,
  MY_ID_CARD_PAGE_HEADER,
} from '@features/employee-management/configs/my-id-card.config';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { IPageHeaderConfig } from '@shared/types';
import { saveBlobAsFile } from '@shared/utility';
import { EmployeeIdCardComponent } from '../employee-id-card/employee-id-card.component';

@Component({
  selector: 'app-my-id-card',
  imports: [PageHeaderComponent, EmployeeIdCardComponent],
  templateUrl: './my-id-card.component.html',
  styleUrl: './my-id-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyIdCardComponent {
  private readonly idCard = viewChild.required(EmployeeIdCardComponent);

  protected readonly pageHeaderConfig = computed<IPageHeaderConfig>(() => ({
    ...MY_ID_CARD_PAGE_HEADER,
    headerButtonConfig: [
      { ...MY_ID_CARD_DOWNLOAD_BUTTON, disabled: !this.idCard().file() },
    ],
  }));

  /** Download is the only header button. */
  protected download(): void {
    const file = this.idCard().file();
    if (file) {
      saveBlobAsFile(file, file.name);
    }
  }
}
